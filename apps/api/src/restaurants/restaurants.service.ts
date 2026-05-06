import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  RestaurantStatus,
  RoleName,
} from '@prisma/client';
import { basename } from 'node:path';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import type { AuthenticatedUser } from '@/common/guards/jwt-auth.guard';
import { PrismaService } from '@/common/prisma/prisma.service';
import { CreateRestaurantDto } from '@/restaurants/dto/create-restaurant.dto';
import { UpdateRestaurantDto } from '@/restaurants/dto/update-restaurant.dto';

@Injectable()
export class RestaurantsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: PaginationQueryDto, user: AuthenticatedUser) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const managerRestaurantIds =
      user.role === 'RESTAURANT_MANAGER'
        ? await this.getManagedRestaurantIds(user.sub)
        : [];

    const where: Prisma.RestaurantWhereInput = {
      deletedAt: null,
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: 'insensitive' } },
              { cuisine: { contains: query.q, mode: 'insensitive' } },
              { country: { contains: query.q, mode: 'insensitive' } },
              { phone: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(query.cuisine
        ? { cuisine: { contains: query.cuisine, mode: 'insensitive' } }
        : {}),
      ...(query.country
        ? { country: { contains: query.country, mode: 'insensitive' } }
        : {}),
      ...(query.featured === 'true' ? { isFeatured: true } : {}),
      ...(query.status ? { status: query.status as RestaurantStatus } : {}),
      ...(user.role === 'RESTAURANT_MANAGER'
        ? { id: { in: managerRestaurantIds } }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.restaurant.findMany({
        where,
        orderBy:
          query.sort === 'rating'
            ? [{ rating: 'desc' }, { createdAt: 'desc' }]
            : { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          media: {
            where: { deletedAt: null },
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      }),
      this.prisma.restaurant.count({ where }),
    ]);

    const data = rows.map((row) => {
      const latestMedia = row.media[0];
      const coverImageUrl = latestMedia
        ? `/uploads/${basename(latestMedia.filePath)}`
        : null;

      return {
        id: row.id,
        name: row.name,
        cuisine: row.cuisine,
        country: row.country,
        phone: row.phone,
        website: row.website,
        address: row.address,
        description: row.description,
        businessType: row.businessType,
        priceTier: row.priceTier,
        openingHours: row.openingHours,
        openingTime: (row as any).openingTime ?? null,
        closingTime: (row as any).closingTime ?? null,
        primaryOfferText: row.primaryOfferText,
        latitude: row.latitude,
        longitude: row.longitude,
        rating: row.rating,
        status: row.status,
        isFeatured: row.isFeatured,
        createdAt: row.createdAt,
        coverImageUrl,
      };
    });

    return { data, total, page, limit };
  }

  async create(dto: CreateRestaurantDto, user: AuthenticatedUser) {
    const restaurant = await this.prisma.restaurant.create({
      data: {
        name: dto.name,
        cuisine: dto.cuisine,
        country: dto.country,
        phone: dto.phone,
        website: dto.website,
        address: dto.address,
        description: dto.description,
        businessType: dto.businessType,
        priceTier: dto.priceTier,
        openingHours: dto.openingHours,
        openingTime: dto.openingTime,
        closingTime: dto.closingTime,
        primaryOfferText: dto.primaryOfferText,
        latitude: dto.latitude,
        longitude: dto.longitude,
        rating: dto.rating ?? 0,
        isFeatured: dto.isFeatured ?? false,
        createdById: user.sub,
      },
    });

    if (user.role === 'RESTAURANT_MANAGER') {
      await this.prisma.restaurantManagerAssignment.create({
        data: {
          restaurantId: restaurant.id,
          managerId: user.sub,
        },
      });
    }

    return restaurant;
  }

  async update(id: number, dto: UpdateRestaurantDto, user: AuthenticatedUser) {
    const restaurant = await this.requireAccessibleRestaurant(id, user);

    return this.prisma.restaurant.update({
      where: { id: restaurant.id },
      data: dto,
    });
  }

  async remove(id: number, user: AuthenticatedUser) {
    const restaurant = await this.requireAccessibleRestaurant(id, user);
    await this.prisma.restaurant.update({
      where: { id: restaurant.id },
      data: { deletedAt: new Date() },
    });
    return { success: true };
  }

  async saveMedia(
    restaurantId: number,
    files: Express.Multer.File[],
    user: AuthenticatedUser,
  ) {
    const restaurant = await this.requireAccessibleRestaurant(restaurantId, user);

    const created = await Promise.all(
      files.map((file) =>
        this.prisma.restaurantMedia.create({
          data: {
            restaurantId: restaurant.id,
            fileName: file.originalname,
            filePath: file.path,
            mimeType: file.mimetype,
            size: file.size,
          },
        }),
      ),
    );

    return created;
  }

  async assertManagerRestaurantAccess(
    managerId: number,
    restaurantId: number,
  ): Promise<boolean> {
    const assignment = await this.prisma.restaurantManagerAssignment.findFirst({
      where: { managerId, restaurantId },
    });
    return Boolean(assignment);
  }

  private async requireAccessibleRestaurant(id: number, user: AuthenticatedUser) {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { id } });
    if (!restaurant || restaurant.deletedAt) {
      throw new NotFoundException('Restaurant not found');
    }

    if (user.role === 'RESTAURANT_MANAGER') {
      const allowed = await this.assertManagerRestaurantAccess(user.sub, id);
      if (!allowed) {
        throw new ForbiddenException('Restaurant is out of scope for this manager');
      }
    }

    return restaurant;
  }

  private async getManagedRestaurantIds(userId: number) {
    const assignments = await this.prisma.restaurantManagerAssignment.findMany({
      where: { managerId: userId },
      select: { restaurantId: true },
    });
    return assignments.map((item) => item.restaurantId);
  }

  async assignManager(restaurantId: number, managerId: number) {
    const manager = await this.prisma.user.findUnique({
      where: { id: managerId },
      include: { role: true },
    });
    if (!manager || manager.role.name !== RoleName.RESTAURANT_MANAGER) {
      throw new NotFoundException('Manager not found');
    }

    await this.prisma.restaurantManagerAssignment.upsert({
      where: { restaurantId_managerId: { restaurantId, managerId } },
      create: { restaurantId, managerId },
      update: {},
    });
  }
}
