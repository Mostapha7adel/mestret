import { Injectable, NotFoundException } from '@nestjs/common';
import { PublicUserStatus } from '@prisma/client';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import { PrismaService } from '@/common/prisma/prisma.service';

@Injectable()
export class PublicUsersService {
  constructor(private readonly prisma: PrismaService) {}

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
      ...(query.status ? { status: query.status as PublicUserStatus } : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.publicUser.count({ where }),
      this.prisma.publicUser.findMany({
        where,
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
        status: item.status,
        createdAt: item.createdAt,
      })),
      total,
      page,
      limit,
    };
  }

  async updateStatus(id: number, status: PublicUserStatus) {
    const existing = await this.prisma.publicUser.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException('Customer not found');
    }

    const updated = await this.prisma.publicUser.update({
      where: { id },
      data: { status },
    });

    return {
      id: updated.id,
      fullName: updated.fullName,
      email: updated.email,
      phone: updated.phone,
      status: updated.status,
      createdAt: updated.createdAt,
    };
  }
}

