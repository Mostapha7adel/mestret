import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CampaignStatus } from '@prisma/client';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import type { AuthenticatedUser } from '@/common/guards/jwt-auth.guard';
import { PrismaService } from '@/common/prisma/prisma.service';
import { isAdminRole } from '@/common/constants/roles';
import { CreateAdDto } from '@/ads/dto/create-ad.dto';
import { UpdateAdDto } from '@/ads/dto/update-ad.dto';
import { RestaurantsService } from '@/restaurants/restaurants.service';

@Injectable()
export class AdsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly restaurantsService: RestaurantsService,
  ) {}

  async list(query: PaginationQueryDto, user: AuthenticatedUser) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: any = {
      deletedAt: null,
      ...(query.status ? { status: query.status as CampaignStatus } : {}),
      ...(query.restaurantId ? { restaurantId: query.restaurantId } : {}),
    };

    if (query.q) {
      where.AND = [
        ...(where.AND ?? []),
        {
          OR: [
            { title: { contains: query.q, mode: 'insensitive' } },
            { sponsor: { contains: query.q, mode: 'insensitive' } },
          ],
        },
      ];
    }

    if (user.role === 'RESTAURANT_MANAGER') {
      const assignments = await this.prisma.restaurantManagerAssignment.findMany({
        where: { managerId: user.sub },
      });
      const managedRestaurantIds = assignments.map((item) => item.restaurantId);
      where.AND = [
        ...(where.AND ?? []),
        { restaurantId: { in: managedRestaurantIds } },
      ];
    }

    const [rows, total] = await Promise.all([
      this.prisma.adCampaign.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.adCampaign.count({ where }),
    ]);

    return { data: rows, total, page, limit };
  }

  async create(dto: CreateAdDto, user: AuthenticatedUser) {
    if (user.role === 'RESTAURANT_MANAGER' && !dto.restaurantId) {
      throw new ForbiddenException('Manager cannot create global campaigns');
    }

    if (dto.restaurantId) {
      await this.assertRestaurantAccess(dto.restaurantId, user);
    }

    return this.prisma.adCampaign.create({
      data: {
        ...dto,
        startAt: dto.startAt ? new Date(dto.startAt) : undefined,
        endAt: dto.endAt ? new Date(dto.endAt) : undefined,
        status: CampaignStatus.DRAFT,
        createdById: user.sub,
      },
    });
  }

  async update(id: number, dto: UpdateAdDto, user: AuthenticatedUser) {
    const ad = await this.requireAccessibleAd(id, user);
    if (dto.restaurantId) {
      await this.assertRestaurantAccess(dto.restaurantId, user);
    }

    return this.prisma.adCampaign.update({
      where: { id: ad.id },
      data: {
        ...dto,
        startAt: dto.startAt ? new Date(dto.startAt) : undefined,
        endAt: dto.endAt ? new Date(dto.endAt) : undefined,
      },
    });
  }

  async remove(id: number, user: AuthenticatedUser) {
    const ad = await this.requireAccessibleAd(id, user);
    await this.prisma.adCampaign.update({
      where: { id: ad.id },
      data: { deletedAt: new Date() },
    });
    return { success: true };
  }

  async setStatus(id: number, status: CampaignStatus) {
    return this.prisma.adCampaign.update({
      where: { id },
      data: { status },
    });
  }

  async findById(id: number) {
    return this.prisma.adCampaign.findUnique({ where: { id } });
  }

  private async requireAccessibleAd(id: number, user: AuthenticatedUser) {
    const ad = await this.prisma.adCampaign.findUnique({ where: { id } });
    if (!ad || ad.deletedAt) {
      throw new NotFoundException('Ad campaign not found');
    }
    if (ad.restaurantId) {
      await this.assertRestaurantAccess(ad.restaurantId, user);
    } else if (user.role === 'RESTAURANT_MANAGER') {
      throw new ForbiddenException('Manager cannot edit global campaigns');
    }
    return ad;
  }

  private async assertRestaurantAccess(restaurantId: number, user: AuthenticatedUser) {
    if (isAdminRole(user.role)) return;
    const allowed = await this.restaurantsService.assertManagerRestaurantAccess(
      user.sub,
      restaurantId,
    );
    if (!allowed) {
      throw new ForbiddenException('Restaurant is out of scope for this manager');
    }
  }
}
