import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  DayOfWeek,
  MenuItemStatus,
  Prisma,
} from '@prisma/client';
import { basename } from 'node:path';
import * as XLSX from 'xlsx';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import type { AuthenticatedUser } from '@/common/guards/jwt-auth.guard';
import { PrismaService } from '@/common/prisma/prisma.service';
import { isAdminRole } from '@/common/constants/roles';
import { CreateMenuItemDto } from '@/menu-items/dto/create-menu-item.dto';
import { UpdateMenuItemDto } from '@/menu-items/dto/update-menu-item.dto';
import { MenuItemBulkUpdateDto } from '@/menu-items/dto/menu-item-components.dto';
import { ReorderMenuItemsDto } from '@/menu-items/dto/reorder-menu-items.dto';
import { RestaurantsService } from '@/restaurants/restaurants.service';

type MenuItemWithRelations = Prisma.MenuItemGetPayload<{
  include: {
    restaurant: true;
    variants: true;
    extraGroups: { include: { options: true } };
    availabilities: true;
    media: true;
  };
}>;

@Injectable()
export class MenuItemsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly restaurantsService: RestaurantsService,
  ) {}

  async list(query: PaginationQueryDto, user: AuthenticatedUser) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.MenuItemWhereInput = {
      deletedAt: null,
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: 'insensitive' } },
              { category: { contains: query.q, mode: 'insensitive' } },
              { description: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(query.status ? { status: query.status as MenuItemStatus } : {}),
      ...(query.restaurantId ? { restaurantId: query.restaurantId } : {}),
    };

    await this.applyManagerScope(where, query, user);

    const [rows, total] = await Promise.all([
      this.prisma.menuItem.findMany({
        where,
        include: {
          restaurant: true,
          variants: {
            where: { deletedAt: null },
            orderBy: { sortOrder: 'asc' },
          },
          extraGroups: {
            where: { deletedAt: null },
            orderBy: { sortOrder: 'asc' },
            include: {
              options: {
                where: { deletedAt: null },
                orderBy: { sortOrder: 'asc' },
              },
            },
          },
          availabilities: {
            where: { deletedAt: null },
            orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
          },
          media: {
            where: { deletedAt: null },
            orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
          },
        },
        skip,
        take: limit,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.menuItem.count({ where }),
    ]);

    return {
      data: rows.map((item) => this.mapMenuItem(item)),
      total,
      page,
      limit,
    };
  }

  async create(dto: CreateMenuItemDto, user: AuthenticatedUser) {
    await this.assertRestaurantAccess(dto.restaurantId, user);
    await this.assertUniqueName(dto.restaurantId, dto.name);
    this.validateAvailabilityWindows(dto.availabilities ?? []);
    this.validateExtraGroups(dto.extraGroups ?? []);

    const created = await this.prisma.$transaction(async (tx) => {
      const menuItem = await tx.menuItem.create({
        data: {
          restaurantId: dto.restaurantId,
          name: dto.name.trim(),
          category: dto.category.trim(),
          description: dto.description?.trim() || null,
          price: dto.price,
          rating: dto.rating ?? 0,
          status: dto.status,
          sortOrder: dto.sortOrder ?? 0,
          stockQty: dto.stockQty ?? null,
          lowStockThreshold: dto.lowStockThreshold ?? 5,
          isOutOfStock: (dto.stockQty ?? 1) <= 0,
          createdById: user.sub,
        },
      });

      await this.replaceItemRelations(tx, menuItem.id, dto);
      return menuItem.id;
    });

    return this.getById(created, user);
  }

  async update(id: number, dto: UpdateMenuItemDto, user: AuthenticatedUser) {
    const menuItem = await this.prisma.menuItem.findUnique({ where: { id } });
    if (!menuItem || menuItem.deletedAt) {
      throw new NotFoundException('Menu item not found');
    }

    const targetRestaurantId = dto.restaurantId ?? menuItem.restaurantId;
    await this.assertRestaurantAccess(targetRestaurantId, user);
    if (dto.name) {
      await this.assertUniqueName(targetRestaurantId, dto.name, id);
    }
    if (dto.availabilities) {
      this.validateAvailabilityWindows(dto.availabilities);
    }
    if (dto.extraGroups) {
      this.validateExtraGroups(dto.extraGroups);
    }

    await this.prisma.$transaction(async (tx) => {
      const nextStockQty =
        dto.stockQty !== undefined ? dto.stockQty : menuItem.stockQty;
      const nextIsOutOfStock =
        dto.isOutOfStock !== undefined
          ? dto.isOutOfStock
          : nextStockQty !== null && nextStockQty !== undefined
            ? nextStockQty <= 0
            : menuItem.isOutOfStock;

      await tx.menuItem.update({
        where: { id },
        data: {
          restaurantId: targetRestaurantId,
          name: dto.name?.trim(),
          category: dto.category?.trim(),
          description: dto.description !== undefined ? dto.description?.trim() || null : undefined,
          price: dto.price,
          rating: dto.rating,
          status: dto.status,
          sortOrder: dto.sortOrder,
          stockQty: dto.stockQty,
          lowStockThreshold: dto.lowStockThreshold,
          isOutOfStock: nextIsOutOfStock,
        },
      });

      await this.replaceItemRelations(tx, id, dto);
    });

    return this.getById(id, user);
  }

  async remove(id: number, user: AuthenticatedUser) {
    const menuItem = await this.prisma.menuItem.findUnique({ where: { id } });
    if (!menuItem || menuItem.deletedAt) {
      throw new NotFoundException('Menu item not found');
    }
    await this.assertRestaurantAccess(menuItem.restaurantId, user);

    const deletedAt = new Date();
    await this.prisma.$transaction(async (tx) => {
      await tx.menuItem.update({
        where: { id },
        data: { deletedAt },
      });
      await tx.menuItemVariant.updateMany({ where: { menuItemId: id }, data: { deletedAt } });
      await tx.menuItemExtraGroup.updateMany({ where: { menuItemId: id }, data: { deletedAt } });
      await tx.menuItemAvailability.updateMany({ where: { menuItemId: id }, data: { deletedAt } });
      await tx.menuItemMedia.updateMany({ where: { menuItemId: id }, data: { deletedAt } });
    });
    return { success: true };
  }

  async bulkUpdate(dto: MenuItemBulkUpdateDto, user: AuthenticatedUser) {
    if (!dto.ids.length) {
      throw new BadRequestException('No menu item ids provided');
    }

    const items = await this.prisma.menuItem.findMany({
      where: { id: { in: dto.ids }, deletedAt: null },
    });
    if (!items.length) {
      throw new NotFoundException('No menu items found');
    }
    for (const item of items) {
      await this.assertRestaurantAccess(item.restaurantId, user);
    }

    if (dto.action === 'SET_STATUS') {
      if (!dto.status) {
        throw new BadRequestException('status is required for SET_STATUS');
      }
      await this.prisma.menuItem.updateMany({
        where: { id: { in: dto.ids }, deletedAt: null },
        data: { status: dto.status as MenuItemStatus },
      });
    } else if (dto.action === 'SET_CATEGORY') {
      if (!dto.category?.trim()) {
        throw new BadRequestException('category is required for SET_CATEGORY');
      }
      await this.prisma.menuItem.updateMany({
        where: { id: { in: dto.ids }, deletedAt: null },
        data: { category: dto.category.trim() },
      });
    } else {
      if (dto.percent === undefined) {
        throw new BadRequestException('percent is required for price actions');
      }
      const factor =
        dto.action === 'INCREASE_PRICE_PERCENT'
          ? 1 + dto.percent / 100
          : 1 - dto.percent / 100;
      if (factor < 0) {
        throw new BadRequestException('Invalid percent value');
      }
      await this.prisma.$transaction(
        items.map((item) =>
          this.prisma.menuItem.update({
            where: { id: item.id },
            data: { price: Number(item.price) * factor },
          }),
        ),
      );
    }

    return { success: true, affected: items.length };
  }

  async reorder(dto: ReorderMenuItemsDto, user: AuthenticatedUser) {
    await this.assertRestaurantAccess(dto.restaurantId, user);
    if (!dto.ids.length) {
      throw new BadRequestException('ids are required');
    }

    const items = await this.prisma.menuItem.findMany({
      where: {
        id: { in: dto.ids },
        restaurantId: dto.restaurantId,
        deletedAt: null,
      },
      select: { id: true },
    });
    if (items.length !== dto.ids.length) {
      throw new BadRequestException('Some ids are invalid for the selected restaurant');
    }

    await this.prisma.$transaction(
      dto.ids.map((id, index) =>
        this.prisma.menuItem.update({
          where: { id },
          data: { sortOrder: index + 1 },
        }),
      ),
    );
    return { success: true };
  }

  async analytics(user: AuthenticatedUser, restaurantId?: number) {
    const where: Prisma.MenuItemWhereInput = { deletedAt: null };
    if (restaurantId) {
      where.restaurantId = restaurantId;
      await this.assertRestaurantAccess(restaurantId, user);
    } else if (user.role === 'RESTAURANT_MANAGER') {
      const ids = await this.getManagedRestaurantIds(user.sub);
      where.restaurantId = { in: ids };
    }

    const items = await this.prisma.menuItem.findMany({
      where,
      include: {
        availabilities: { where: { deletedAt: null } },
      },
    });

    const byCategoryMap = new Map<string, number>();
    for (const item of items) {
      byCategoryMap.set(item.category, (byCategoryMap.get(item.category) ?? 0) + 1);
    }

    const avgPrice =
      items.length === 0
        ? 0
        : items.reduce((sum, item) => sum + Number(item.price), 0) / items.length;
    const outOfStock = items.filter((item) => item.isOutOfStock).length;
    const lowStock = items.filter(
      (item) =>
        !item.isOutOfStock &&
        item.stockQty !== null &&
        item.lowStockThreshold !== null &&
        item.stockQty <= item.lowStockThreshold,
    ).length;
    const scheduled = items.filter((item) => item.availabilities.length > 0).length;

    return {
      totals: {
        items: items.length,
        avgPrice: Number(avgPrice.toFixed(2)),
        outOfStock,
        lowStock,
        scheduled,
      },
      byCategory: Array.from(byCategoryMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
      topExpensive: items
        .sort((a, b) => Number(b.price) - Number(a.price))
        .slice(0, 5)
        .map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          price: Number(item.price),
        })),
    };
  }

  async exportExcel(user: AuthenticatedUser, restaurantId?: number) {
    const where: Prisma.MenuItemWhereInput = { deletedAt: null };
    if (restaurantId) {
      await this.assertRestaurantAccess(restaurantId, user);
      where.restaurantId = restaurantId;
    } else if (user.role === 'RESTAURANT_MANAGER') {
      const ids = await this.getManagedRestaurantIds(user.sub);
      where.restaurantId = { in: ids };
    }

    const rows = await this.prisma.menuItem.findMany({
      where,
      include: {
        restaurant: true,
        variants: { where: { deletedAt: null }, orderBy: { sortOrder: 'asc' } },
        extraGroups: {
          where: { deletedAt: null },
          orderBy: { sortOrder: 'asc' },
          include: { options: { where: { deletedAt: null }, orderBy: { sortOrder: 'asc' } } },
        },
        availabilities: { where: { deletedAt: null }, orderBy: { dayOfWeek: 'asc' } },
      },
      orderBy: [{ restaurantId: 'asc' }, { sortOrder: 'asc' }],
    });

    const payload = rows.map((item) => ({
      id: item.id,
      restaurantId: item.restaurantId,
      restaurantName: item.restaurant.name,
      name: item.name,
      category: item.category,
      description: item.description ?? '',
      price: Number(item.price),
      rating: (item as any).rating ?? 0,
      status: item.status,
      sortOrder: item.sortOrder,
      stockQty: item.stockQty ?? '',
      lowStockThreshold: item.lowStockThreshold ?? '',
      isOutOfStock: item.isOutOfStock ? 'YES' : 'NO',
      variantsJson: JSON.stringify(
        item.variants.map((variant) => ({
          name: variant.name,
          priceDelta: Number(variant.priceDelta),
          isDefault: variant.isDefault,
          sortOrder: variant.sortOrder,
        })),
      ),
      extraGroupsJson: JSON.stringify(
        item.extraGroups.map((group) => ({
          name: group.name,
          required: group.required,
          minSelect: group.minSelect,
          maxSelect: group.maxSelect,
          sortOrder: group.sortOrder,
          options: group.options.map((option) => ({
            name: option.name,
            priceDelta: Number(option.priceDelta),
            isActive: option.isActive,
            sortOrder: option.sortOrder,
          })),
        })),
      ),
      availabilitiesJson: JSON.stringify(
        item.availabilities.map((slot) => ({
          dayOfWeek: slot.dayOfWeek,
          startTime: slot.startTime,
          endTime: slot.endTime,
        })),
      ),
    }));

    const workbook = XLSX.utils.book_new();
    const sheet = XLSX.utils.json_to_sheet(payload);
    XLSX.utils.book_append_sheet(workbook, sheet, 'menu_items');
    return XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
  }

  async importExcel(fileBuffer: Buffer, user: AuthenticatedUser) {
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new BadRequestException('Excel file has no sheets');
    }
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
      workbook.Sheets[firstSheetName],
      { defval: '' },
    );

    let created = 0;
    const errors: string[] = [];

    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index];
      try {
        const restaurantId = Number(row.restaurantId);
        const name = String(row.name ?? '').trim();
        const category = String(row.category ?? '').trim();
        const price = Number(row.price);
        const status = String(row.status || 'AVAILABLE') as MenuItemStatus;

        if (!restaurantId || !name || !category || !Number.isFinite(price)) {
          throw new BadRequestException('Missing mandatory columns');
        }
        await this.assertRestaurantAccess(restaurantId, user);
        await this.assertUniqueName(restaurantId, name);

        const dto: CreateMenuItemDto = {
          restaurantId,
          name,
          category,
          description: String(row.description ?? '').trim() || undefined,
          price,
          rating: Number(row.rating || 0),
          status:
            status === MenuItemStatus.UNAVAILABLE
              ? MenuItemStatus.UNAVAILABLE
              : MenuItemStatus.AVAILABLE,
          sortOrder: Number(row.sortOrder || 0),
          stockQty:
            row.stockQty === '' || row.stockQty === null ? undefined : Number(row.stockQty),
          lowStockThreshold:
            row.lowStockThreshold === '' || row.lowStockThreshold === null
              ? undefined
              : Number(row.lowStockThreshold),
          variants: this.parseJsonArray(row.variantsJson) ?? [],
          extraGroups: this.parseJsonArray(row.extraGroupsJson) ?? [],
          availabilities: this.parseJsonArray(row.availabilitiesJson) ?? [],
        };
        this.validateAvailabilityWindows(dto.availabilities ?? []);
        this.validateExtraGroups(dto.extraGroups ?? []);

        await this.prisma.$transaction(async (tx) => {
          const menuItem = await tx.menuItem.create({
            data: {
              restaurantId: dto.restaurantId,
              name: dto.name,
              category: dto.category,
              description: dto.description ?? null,
              price: dto.price,
              rating: dto.rating ?? 0,
              status: dto.status,
              sortOrder: dto.sortOrder ?? 0,
              stockQty: dto.stockQty ?? null,
              lowStockThreshold: dto.lowStockThreshold ?? 5,
              isOutOfStock: (dto.stockQty ?? 1) <= 0,
              createdById: user.sub,
            },
          });
          await this.replaceItemRelations(tx, menuItem.id, dto);
        });
        created += 1;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error while importing';
        errors.push(`Row ${index + 2}: ${message}`);
      }
    }

    return {
      success: true,
      created,
      failed: errors.length,
      errors,
    };
  }

  async saveMedia(
    menuItemId: number,
    files: Express.Multer.File[],
    user: AuthenticatedUser,
  ) {
    const menuItem = await this.prisma.menuItem.findUnique({ where: { id: menuItemId } });
    if (!menuItem || menuItem.deletedAt) {
      throw new NotFoundException('Menu item not found');
    }
    await this.assertRestaurantAccess(menuItem.restaurantId, user);

    const hasPrimary = await this.prisma.menuItemMedia.findFirst({
      where: { menuItemId, deletedAt: null, isPrimary: true },
    });

    const created = await this.prisma.$transaction(
      files.map((file, index) =>
        this.prisma.menuItemMedia.create({
          data: {
            menuItemId,
            fileName: file.originalname,
            filePath: file.path,
            mimeType: file.mimetype,
            size: file.size,
            isPrimary: !hasPrimary && index === 0,
            sortOrder: index + 1,
          },
        }),
      ),
    );

    return created.map((item) => ({
      id: item.id,
      fileName: item.fileName,
      url: `/uploads/${basename(item.filePath)}`,
      isPrimary: item.isPrimary,
    }));
  }

  private async getById(id: number, user: AuthenticatedUser) {
    const item = await this.prisma.menuItem.findUnique({
      where: { id },
      include: {
        restaurant: true,
        variants: {
          where: { deletedAt: null },
          orderBy: { sortOrder: 'asc' },
        },
        extraGroups: {
          where: { deletedAt: null },
          orderBy: { sortOrder: 'asc' },
          include: {
            options: {
              where: { deletedAt: null },
              orderBy: { sortOrder: 'asc' },
            },
          },
        },
        availabilities: {
          where: { deletedAt: null },
          orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        },
        media: {
          where: { deletedAt: null },
          orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
        },
      },
    });
    if (!item || item.deletedAt) {
      throw new NotFoundException('Menu item not found');
    }
    await this.assertRestaurantAccess(item.restaurantId, user);
    return this.mapMenuItem(item);
  }

  private mapMenuItem(item: MenuItemWithRelations) {
    const computedAvailability = this.resolveLiveAvailability(item);
    return {
      id: item.id,
      name: item.name,
      category: item.category,
      description: item.description,
      price: Number(item.price),
      rating: (item as any).rating ?? 0,
      status: item.status,
      computedStatus: computedAvailability.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE',
      computedStatusReason: computedAvailability.reason,
      sortOrder: item.sortOrder,
      stockQty: item.stockQty,
      lowStockThreshold: item.lowStockThreshold,
      isOutOfStock: item.isOutOfStock,
      restaurantId: item.restaurantId,
      restaurantName: item.restaurant.name,
      createdAt: item.createdAt,
      variants: item.variants.map((variant) => ({
        id: variant.id,
        name: variant.name,
        priceDelta: Number(variant.priceDelta),
        isDefault: variant.isDefault,
        sortOrder: variant.sortOrder,
      })),
      extraGroups: item.extraGroups.map((group) => ({
        id: group.id,
        name: group.name,
        required: group.required,
        minSelect: group.minSelect,
        maxSelect: group.maxSelect,
        sortOrder: group.sortOrder,
        options: group.options.map((option) => ({
          id: option.id,
          name: option.name,
          priceDelta: Number(option.priceDelta),
          isActive: option.isActive,
          sortOrder: option.sortOrder,
        })),
      })),
      availabilities: item.availabilities.map((slot) => ({
        id: slot.id,
        dayOfWeek: slot.dayOfWeek,
        startTime: slot.startTime,
        endTime: slot.endTime,
      })),
      media: item.media.map((media) => ({
        id: media.id,
        fileName: media.fileName,
        isPrimary: media.isPrimary,
        url: `/uploads/${basename(media.filePath)}`,
      })),
    };
  }

  private resolveLiveAvailability(item: MenuItemWithRelations) {
    if (item.status === MenuItemStatus.UNAVAILABLE) {
      return { isAvailable: false, reason: 'MANUALLY_UNAVAILABLE' };
    }
    if (item.isOutOfStock) {
      return { isAvailable: false, reason: 'OUT_OF_STOCK' };
    }
    if (!item.availabilities.length) {
      return { isAvailable: true, reason: 'ALWAYS_AVAILABLE' };
    }

    const now = new Date();
    const day = this.toDayOfWeek(now.getDay());
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const current = `${hh}:${mm}`;

    const hasWindow = item.availabilities.some(
      (slot) =>
        slot.dayOfWeek === day &&
        slot.startTime <= current &&
        slot.endTime >= current,
    );
    return {
      isAvailable: hasWindow,
      reason: hasWindow ? 'WITHIN_SCHEDULE' : 'OUTSIDE_SCHEDULE',
    };
  }

  private async applyManagerScope(
    where: Prisma.MenuItemWhereInput,
    query: PaginationQueryDto,
    user: AuthenticatedUser,
  ) {
    if (user.role !== 'RESTAURANT_MANAGER') return;
    const managedRestaurantIds = await this.getManagedRestaurantIds(user.sub);
    if (query.restaurantId) {
      where.restaurantId = {
        in: managedRestaurantIds.filter((id) => id === query.restaurantId),
      };
    } else {
      where.restaurantId = { in: managedRestaurantIds };
    }
  }

  private async replaceItemRelations(
    tx: Prisma.TransactionClient,
    menuItemId: number,
    dto: Pick<CreateMenuItemDto, 'variants' | 'extraGroups' | 'availabilities'>,
  ) {
    if (dto.variants !== undefined) {
      await tx.menuItemVariant.updateMany({
        where: { menuItemId, deletedAt: null },
        data: { deletedAt: new Date() },
      });
      if (dto.variants.length > 0) {
        await tx.menuItemVariant.createMany({
          data: dto.variants.map((variant, index) => ({
            menuItemId,
            name: variant.name.trim(),
            priceDelta: variant.priceDelta,
            isDefault: variant.isDefault ?? index === 0,
            sortOrder: variant.sortOrder ?? index + 1,
          })),
        });
      }
    }

    if (dto.extraGroups !== undefined) {
      const existingGroups = await tx.menuItemExtraGroup.findMany({
        where: { menuItemId, deletedAt: null },
        select: { id: true },
      });
      if (existingGroups.length > 0) {
        const groupIds = existingGroups.map((item) => item.id);
        await tx.menuItemExtraOption.updateMany({
          where: { groupId: { in: groupIds }, deletedAt: null },
          data: { deletedAt: new Date() },
        });
        await tx.menuItemExtraGroup.updateMany({
          where: { id: { in: groupIds }, deletedAt: null },
          data: { deletedAt: new Date() },
        });
      }

      for (let gIndex = 0; gIndex < dto.extraGroups.length; gIndex += 1) {
        const group = dto.extraGroups[gIndex];
        const createdGroup = await tx.menuItemExtraGroup.create({
          data: {
            menuItemId,
            name: group.name.trim(),
            required: group.required ?? false,
            minSelect: group.minSelect ?? 0,
            maxSelect: group.maxSelect ?? null,
            sortOrder: group.sortOrder ?? gIndex + 1,
          },
        });
        if (group.options.length > 0) {
          await tx.menuItemExtraOption.createMany({
            data: group.options.map((option, oIndex) => ({
              groupId: createdGroup.id,
              name: option.name.trim(),
              priceDelta: option.priceDelta,
              isActive: option.isActive ?? true,
              sortOrder: option.sortOrder ?? oIndex + 1,
            })),
          });
        }
      }
    }

    if (dto.availabilities !== undefined) {
      await tx.menuItemAvailability.updateMany({
        where: { menuItemId, deletedAt: null },
        data: { deletedAt: new Date() },
      });
      if (dto.availabilities.length > 0) {
        await tx.menuItemAvailability.createMany({
          data: dto.availabilities.map((slot) => ({
            menuItemId,
            dayOfWeek: slot.dayOfWeek,
            startTime: slot.startTime,
            endTime: slot.endTime,
          })),
        });
      }
    }
  }

  private validateAvailabilityWindows(
    slots: Array<{ dayOfWeek: DayOfWeek; startTime: string; endTime: string }>,
  ) {
    for (const slot of slots) {
      if (slot.endTime <= slot.startTime) {
        throw new BadRequestException(
          `Invalid availability window for ${slot.dayOfWeek}`,
        );
      }
    }
  }

  private validateExtraGroups(
    groups: Array<{ required?: boolean; minSelect?: number; maxSelect?: number; options: Array<unknown> }>,
  ) {
    for (const group of groups) {
      if (group.options.length === 0) {
        throw new BadRequestException('Each extra group must have at least one option');
      }
      const minSelect = group.minSelect ?? 0;
      const maxSelect = group.maxSelect;
      if (maxSelect !== undefined && maxSelect < minSelect) {
        throw new BadRequestException('maxSelect must be greater than or equal to minSelect');
      }
      if (group.required && minSelect < 1) {
        throw new BadRequestException('required extra group must have minSelect >= 1');
      }
    }
  }

  private async assertUniqueName(
    restaurantId: number,
    name: string,
    excludeId?: number,
  ) {
    const duplicated = await this.prisma.menuItem.findFirst({
      where: {
        restaurantId,
        deletedAt: null,
        ...(excludeId ? { id: { not: excludeId } } : {}),
        name: { equals: name.trim(), mode: 'insensitive' },
      },
      select: { id: true },
    });
    if (duplicated) {
      throw new BadRequestException('Duplicate item name in this restaurant');
    }
  }

  private async assertRestaurantAccess(restaurantId: number, user: AuthenticatedUser) {
    if (isAdminRole(user.role)) return;
    const canAccess = await this.restaurantsService.assertManagerRestaurantAccess(
      user.sub,
      restaurantId,
    );
    if (!canAccess) {
      throw new ForbiddenException('Restaurant is out of scope for this manager');
    }
  }

  private async getManagedRestaurantIds(userId: number) {
    const assignments = await this.prisma.restaurantManagerAssignment.findMany({
      where: { managerId: userId },
      select: { restaurantId: true },
    });
    return assignments.map((item) => item.restaurantId);
  }

  private parseJsonArray(value: unknown) {
    if (!value || typeof value !== 'string') return undefined;
    const raw = value.trim();
    if (!raw) return undefined;
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) return parsed;
      return undefined;
    } catch {
      return undefined;
    }
  }

  private toDayOfWeek(day: number): DayOfWeek {
    const map: DayOfWeek[] = [
      DayOfWeek.SUNDAY,
      DayOfWeek.MONDAY,
      DayOfWeek.TUESDAY,
      DayOfWeek.WEDNESDAY,
      DayOfWeek.THURSDAY,
      DayOfWeek.FRIDAY,
      DayOfWeek.SATURDAY,
    ];
    return map[day] ?? DayOfWeek.SUNDAY;
  }
}
