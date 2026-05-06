import { Module } from '@nestjs/common';
import { CampaignApprovalsController } from '@/campaign-approvals/campaign-approvals.controller';
import { CampaignApprovalsService } from '@/campaign-approvals/campaign-approvals.service';
import { AdsModule } from '@/ads/ads.module';
import { OffersModule } from '@/offers/offers.module';

@Module({
  imports: [OffersModule, AdsModule],
  controllers: [CampaignApprovalsController],
  providers: [CampaignApprovalsService],
})
export class CampaignApprovalsModule {}
