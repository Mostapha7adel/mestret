import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CampaignStatus } from '@prisma/client';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import type { AuthenticatedUser } from '@/common/guards/jwt-auth.guard';
import { PrismaService } from '@/common/prisma/prisma.service';
import { isAdminRole } from '@/common/constants/roles';
import { CreateOfferDto } from '@/offers/dto/create-offer.dto';
import { UpdateOfferDto } from '@/offers/dto/update-offer.dto';
import { RestaurantsService } from '@/restaurants/restaurants.service';

@Injectable()
export class OffersService {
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
            { code: { contains: query.q, mode: 'insensitive' } },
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
      this.prisma.offer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.offer.count({ where }),
    ]);

    return { data: rows, total, page, limit };
  }

  async create(dto: CreateOfferDto, user: AuthenticatedUser) {
    if (user.role === 'RESTAURANT_MANAGER' && !dto.restaurantId) {
      throw new ForbiddenException('Manager cannot create global campaigns');
    }

    if (dto.restaurantId) {
      await this.assertRestaurantAccess(dto.restaurantId, user);
    }

    const existing = await this.prisma.offer.findUnique({ where: { code: dto.code } });
    if (existing && !existing.deletedAt) {
      throw new ConflictException('Offer code already exists');
    }

    return this.prisma.offer.create({
      data: {
        ...dto,
        status: CampaignStatus.DRAFT,
        startAt: dto.startAt ? new Date(dto.startAt) : undefined,
        endAt: dto.endAt ? new Date(dto.endAt) : undefined,
        createdById: user.sub,
      },
    });
  }

  async update(id: number, dto: UpdateOfferDto, user: AuthenticatedUser) {
    const offer = await this.requireAccessibleOffer(id, user);
    if (dto.restaurantId) {
      await this.assertRestaurantAccess(dto.restaurantId, user);
    }

    return this.prisma.offer.update({
      where: { id: offer.id },
      data: {
        ...dto,
        startAt: dto.startAt ? new Date(dto.startAt) : undefined,
        endAt: dto.endAt ? new Date(dto.endAt) : undefined,
      },
    });
  }

  async remove(id: number, user: AuthenticatedUser) {
    const offer = await this.requireAccessibleOffer(id, user);
    await this.prisma.offer.update({
      where: { id: offer.id },
      data: { deletedAt: new Date() },
    });
    return { success: true };
  }

  async setStatus(id: number, status: CampaignStatus) {
    return this.prisma.offer.update({
      where: { id },
      data: { status },
    });
  }

  async findById(id: number) {
    return this.prisma.offer.findUnique({ where: { id } });
  }

  private async requireAccessibleOffer(id: number, user: AuthenticatedUser) {
    const offer = await this.prisma.offer.findUnique({ where: { id } });
    if (!offer || offer.deletedAt) {
      throw new NotFoundException('Offer not found');
    }
    if (offer.restaurantId) {
      await this.assertRestaurantAccess(offer.restaurantId, user);
    } else if (user.role === 'RESTAURANT_MANAGER') {
      throw new ForbiddenException('Manager cannot edit global campaigns');
    }
    return offer;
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
