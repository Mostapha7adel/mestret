import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RoleName, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import type { AuthenticatedUser } from '@/common/guards/jwt-auth.guard';
import { PrismaService } from '@/common/prisma/prisma.service';
import { CreateUserDto } from '@/users/dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: { role: true },
    });

    if (existing && !existing.deletedAt) {
      throw new ConflictException('Email already in use');
    }

    const role = await this.prisma.role.findUnique({
      where: { name: dto.role },
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const created = await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        passwordHash,
        phone: dto.phone,
        roleId: role.id,
        status: dto.status ?? UserStatus.ACTIVE,
      },
      include: { role: true },
    });

    return {
      id: created.id,
      fullName: created.fullName,
      email: created.email,
      phone: created.phone,
      role: created.role.name,
      status: created.status,
      createdAt: created.createdAt,
    };
  }

  async list(query: PaginationQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where = {
      deletedAt: null,
      ...(query.q
        ? {
            OR: [
              { fullName: { contains: query.q, mode: 'insensitive' as const } },
              { email: { contains: query.q, mode: 'insensitive' as const } },
              { phone: { contains: query.q, mode: 'insensitive' as const } },
            ],
          }
        : {}),
      ...(query.status ? { status: query.status as UserStatus } : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        include: { role: true },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      data: rows.map((item) => ({
        id: item.id,
        fullName: item.fullName,
        email: item.email,
        phone: item.phone,
        role: item.role.name,
        status: item.status,
        createdAt: item.createdAt,
      })),
      total,
      page,
      limit,
    };
  }

  async updateStatus(
    userId: number,
    status: UserStatus,
    actor: AuthenticatedUser,
  ) {
    const existing = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException('User not found');
    }

    if (status === UserStatus.BLOCKED && existing.id === actor.sub) {
      throw new BadRequestException('You cannot block your own account');
    }

    if (
      existing.role.name === RoleName.SUPER_ADMIN &&
      actor.role !== 'SUPER_ADMIN'
    ) {
      throw new ForbiddenException('Only super admin can manage super admin account');
    }

    if (actor.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Only super admin can manage users');
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { status },
      include: { role: true },
    });

    return {
      id: updated.id,
      fullName: updated.fullName,
      email: updated.email,
      phone: updated.phone,
      role: updated.role.name,
      status: updated.status,
      createdAt: updated.createdAt,
    };
  }
}
