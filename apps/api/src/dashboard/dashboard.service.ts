import { Injectable } from '@nestjs/common';
import { ApprovalDecisionStatus, CampaignStatus, UserStatus } from '@prisma/client';
import { PrismaService } from '@/common/prisma/prisma.service';

const AR_DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async overview() {
    const [
      restaurants,
      activeUsers,
      topRestaurants,
      inactiveRestaurants,
      restaurantsWithoutLocation,
      restaurantsWithoutCover,
      pendingApprovals,
      lowStockRows,
    ] = await Promise.all([
      this.prisma.restaurant.count({ where: { deletedAt: null } }),
      this.prisma.user.count({
        where: { deletedAt: null, status: UserStatus.ACTIVE },
      }),
      this.prisma.restaurant.findMany({
        where: { deletedAt: null },
        orderBy: { rating: 'desc' },
        take: 4,
      }),
      this.prisma.restaurant.count({
        where: { deletedAt: null, status: 'INACTIVE' },
      }),
      this.prisma.restaurant.count({
        where: {
          deletedAt: null,
          OR: [{ latitude: null }, { longitude: null }],
        },
      }),
      this.prisma.restaurant.count({
        where: {
          deletedAt: null,
          media: { none: { deletedAt: null } },
        },
      }),
      this.prisma.campaignApproval.count({
        where: { status: ApprovalDecisionStatus.PENDING },
      }),
      this.prisma.menuItem.findMany({
        where: {
          deletedAt: null,
          status: 'AVAILABLE',
          isOutOfStock: false,
          stockQty: { not: null },
          lowStockThreshold: { not: null },
        },
        select: {
          stockQty: true,
          lowStockThreshold: true,
        },
      }),
    ]);

    const totalRatings = await this.prisma.restaurant.aggregate({
      _avg: { rating: true },
      where: { deletedAt: null },
    });

    const weekly = this.buildWeeklyStats();

    return {
      totals: {
        restaurants,
        activeUsers,
        avgRating: Number(totalRatings._avg.rating ?? 0),
        interactionRate: restaurants === 0 ? 0 : (activeUsers / restaurants) * 10,
      },
      weekly,
      topRestaurants: topRestaurants.map((item) => ({
        name: item.name,
        rating: item.rating,
        reviews: Math.round(item.rating * 180),
      })),
      operations: {
        inactiveRestaurants,
        restaurantsWithoutLocation,
        restaurantsWithoutCover,
        pendingApprovals,
        lowStockItems: lowStockRows.filter(
          (item) =>
            item.stockQty !== null &&
            item.lowStockThreshold !== null &&
            item.stockQty <= item.lowStockThreshold,
        ).length,
        activeCampaigns: await this.countActiveCampaigns(),
      },
    };
  }

  private async countActiveCampaigns() {
    const [activeOffers, activeAds] = await Promise.all([
      this.prisma.offer.count({
        where: {
          deletedAt: null,
          status: { in: [CampaignStatus.ACTIVE, CampaignStatus.APPROVED] },
        },
      }),
      this.prisma.adCampaign.count({
        where: {
          deletedAt: null,
          status: { in: [CampaignStatus.ACTIVE, CampaignStatus.APPROVED] },
        },
      }),
    ]);
    return activeOffers + activeAds;
  }

  private buildWeeklyStats() {
    const today = new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(today);
      day.setDate(today.getDate() - (6 - index));
      const dayIndex = day.getDay();
      const visits = 1200 + (index + 1) * 370;
      const users = 500 + (index + 1) * 220;
      return {
        name: AR_DAYS[dayIndex],
        visits,
        users,
      };
    });
  }
}
