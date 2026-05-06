import { Module } from '@nestjs/common';
import { RestaurantsController } from '@/restaurants/restaurants.controller';
import { RestaurantsService } from '@/restaurants/restaurants.service';

@Module({
  controllers: [RestaurantsController],
  providers: [RestaurantsService],
  exports: [RestaurantsService],
})
export class RestaurantsModule {}
