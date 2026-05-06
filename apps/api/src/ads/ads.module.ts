import { Module } from '@nestjs/common';
import { AdsController } from '@/ads/ads.controller';
import { AdsService } from '@/ads/ads.service';
import { RestaurantsModule } from '@/restaurants/restaurants.module';

@Module({
  imports: [RestaurantsModule],
  controllers: [AdsController],
  providers: [AdsService],
  exports: [AdsService],
})
export class AdsModule {}
