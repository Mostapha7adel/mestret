import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { CampaignStatus } from '@prisma/client';
import { PrismaService } from '@/common/prisma/prisma.service';

@Injectable()
export class CampaignStatusScheduler {
  private readonly logger = new Logger(CampaignStatusScheduler.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron('*/5 * * * *')
  async syncCampaignStatus() {
    const now = new Date();

    const [activatedOffers, expiredOffers, activatedAds, expiredAds] =
      await Promise.all([
        this.prisma.offer.updateMany({
          where: {
            deletedAt: null,
            status: CampaignStatus.APPROVED,
            OR: [{ startAt: null }, { startAt: { lte: now } }],
            AND: [{ OR: [{ endAt: null }, { endAt: { gt: now } }] }],
          },
          data: { status: CampaignStatus.ACTIVE },
        }),
        this.prisma.offer.updateMany({
          where: {
            deletedAt: null,
            status: CampaignStatus.ACTIVE,
            endAt: { lte: now },
          },
          data: { status: CampaignStatus.EXPIRED },
        }),
        this.prisma.adCampaign.updateMany({
          where: {
            deletedAt: null,
            status: CampaignStatus.APPROVED,
            OR: [{ startAt: null }, { startAt: { lte: now } }],
            AND: [{ OR: [{ endAt: null }, { endAt: { gt: now } }] }],
          },
          data: { status: CampaignStatus.ACTIVE },
        }),
        this.prisma.adCampaign.updateMany({
          where: {
            deletedAt: null,
            status: CampaignStatus.ACTIVE,
            endAt: { lte: now },
          },
          data: { status: CampaignStatus.EXPIRED },
        }),
      ]);

    const changed =
      activatedOffers.count +
      expiredOffers.count +
      activatedAds.count +
      expiredAds.count;
    if (changed > 0) {
      this.logger.log(`Updated ${changed} campaign statuses`);
    }
  }
}
