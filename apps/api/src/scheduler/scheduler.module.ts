import { Module } from '@nestjs/common';
import { CampaignStatusScheduler } from '@/scheduler/campaign-status.scheduler';

@Module({
  providers: [CampaignStatusScheduler],
})
export class SchedulerModule {}
