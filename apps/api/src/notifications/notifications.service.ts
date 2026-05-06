import { Injectable } from '@nestjs/common';
import {
  CampaignStatus,
  RestaurantStatus,
  RoleName,
  UserStatus,
} from '@prisma/client';
import type { AuthenticatedUser } from '@/common/guards/jwt-auth.guard';
import { PrismaService } from '@/common/prisma/prisma.service';

type NotificationItem = {
  id: string;
  type: 'APPROVAL' | 'RESTAURANT' | 'USER' | 'CAMPAIGN' | 'SUBSCRIPTION';
  title: string;
  description: string;
  createdAt: string;
};

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(user: AuthenticatedUser, limit: number) {
    const restaurantScope =
      user.role === RoleName.RESTAURANT_MANAGER
        ? await this.getManagedRestaurantIds(user.sub)
        : null;

    const scopedRestaurantWhere =
      restaurantScope === null ? {} : { id: { in: restaurantScope } };

    const scopedCampaignWhere =
      restaurantScope === null
        ? {}
        : { restaurantId: { in: restaurantScope } };

    const now = new Date();
    const upcoming = new Date(now);
    upcoming.setHours(upcoming.getHours() + 48);

    const [
      pendingOffers,
      pendingAds,
      inactiveRestaurants,
      blockedUsers,
      expiringOffers,
      expiringAds,
      pendingPartnerApplications,
    ] =
      await Promise.all([
        this.prisma.offer.count({
          where: {
            deletedAt: null,
            status: CampaignStatus.PENDING_APPROVAL,
            ...scopedCampaignWhere,
          },
        }),
        this.prisma.adCampaign.count({
          where: {
            deletedAt: null,
            status: CampaignStatus.PENDING_APPROVAL,
            ...scopedCampaignWhere,
          },
        }),
        this.prisma.restaurant.count({
          where: {
            deletedAt: null,
            status: RestaurantStatus.INACTIVE,
            ...scopedRestaurantWhere,
          },
        }),
        user.role === RoleName.SUPER_ADMIN
          ? this.prisma.user.count({
              where: { deletedAt: null, status: UserStatus.BLOCKED },
            })
          : Promise.resolve(0),
        this.prisma.offer.count({
          where: {
            deletedAt: null,
            status: CampaignStatus.ACTIVE,
            endAt: { gte: now, lte: upcoming },
            ...scopedCampaignWhere,
          },
        }),
        this.prisma.adCampaign.count({
          where: {
            deletedAt: null,
            status: CampaignStatus.ACTIVE,
            endAt: { gte: now, lte: upcoming },
            ...scopedCampaignWhere,
          },
        }),
        user.role === RoleName.SUPER_ADMIN
          ? this.prisma.partnerApplication.count({
              where: { status: 'PENDING' },
            })
          : Promise.resolve(0),
      ]);

    const items: NotificationItem[] = [];
    const stamp = new Date().toISOString();

    if (pendingOffers > 0) {
      items.push({
        id: 'pending-offers',
        type: 'APPROVAL',
        title: 'عروض بانتظار الاعتماد',
        description: `يوجد ${pendingOffers} عرض بانتظار اعتماد الإدارة.`,
        createdAt: stamp,
      });
    }

    if (pendingAds > 0) {
      items.push({
        id: 'pending-ads',
        type: 'APPROVAL',
        title: 'إعلانات بانتظار الاعتماد',
        description: `يوجد ${pendingAds} حملة إعلانية تحتاج قرار اعتماد.`,
        createdAt: stamp,
      });
    }

    if (inactiveRestaurants > 0) {
      items.push({
        id: 'inactive-restaurants',
        type: 'RESTAURANT',
        title: 'مطاعم غير مفعلة',
        description: `يوجد ${inactiveRestaurants} مطعم بحالة غير نشط.`,
        createdAt: stamp,
      });
    }

    if (blockedUsers > 0) {
      items.push({
        id: 'blocked-users',
        type: 'USER',
        title: 'حسابات مستخدمين محظورة',
        description: `يوجد ${blockedUsers} مستخدم بحالة محظور.`,
        createdAt: stamp,
      });
    }

    const expiringTotal = expiringOffers + expiringAds;
    if (expiringTotal > 0) {
      items.push({
        id: 'expiring-campaigns',
        type: 'CAMPAIGN',
        title: 'حملات تنتهي قريبًا',
        description: `${expiringTotal} حملة نشطة ستنتهي خلال 48 ساعة.`,
        createdAt: stamp,
      });
    }

    if (pendingPartnerApplications > 0) {
      items.push({
        id: 'pending-subscriptions',
        type: 'SUBSCRIPTION',
        title: 'طلبات اشتراك جديدة',
        description: `يوجد ${pendingPartnerApplications} طلب انضمام/اشتراك بانتظار المراجعة.`,
        createdAt: stamp,
      });
    }

    return {
      unreadCount: items.length,
      items: items.slice(0, limit),
    };
  }

  private async getManagedRestaurantIds(userId: number): Promise<number[]> {
    const assignments = await this.prisma.restaurantManagerAssignment.findMany({
      where: { managerId: userId },
      select: { restaurantId: true },
    });
    return assignments.map((item) => item.restaurantId);
  }
}
