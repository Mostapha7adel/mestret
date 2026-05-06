import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from '@/common/prisma/prisma.module';
import { AuthModule } from '@/auth/auth.module';
import { UsersModule } from '@/users/users.module';
import { RestaurantsModule } from '@/restaurants/restaurants.module';
import { MenuItemsModule } from '@/menu-items/menu-items.module';
import { OffersModule } from '@/offers/offers.module';
import { AdsModule } from '@/ads/ads.module';
import { CampaignApprovalsModule } from '@/campaign-approvals/campaign-approvals.module';
import { DashboardModule } from '@/dashboard/dashboard.module';
import { NotificationsModule } from '@/notifications/notifications.module';
import { PublicModule } from '@/public/public.module';
import { PublicAuthModule } from '@/public-auth/public-auth.module';
import { PublicUsersModule } from '@/public-users/public-users.module';
import { SchedulerModule } from '@/scheduler/scheduler.module';
import { SiteContentModule } from '@/site-content/site-content.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
    RestaurantsModule,
    MenuItemsModule,
    OffersModule,
    AdsModule,
    CampaignApprovalsModule,
    DashboardModule,
    NotificationsModule,
    PublicModule,
    PublicAuthModule,
    PublicUsersModule,
    SiteContentModule,
    SchedulerModule,
  ],
})
export class AppModule {}
