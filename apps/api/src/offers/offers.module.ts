import { Module } from '@nestjs/common';
import { OffersController } from '@/offers/offers.controller';
import { OffersService } from '@/offers/offers.service';
import { RestaurantsModule } from '@/restaurants/restaurants.module';

@Module({
  imports: [RestaurantsModule],
  controllers: [OffersController],
  providers: [OffersService],
  exports: [OffersService],
})
export class OffersModule {}
