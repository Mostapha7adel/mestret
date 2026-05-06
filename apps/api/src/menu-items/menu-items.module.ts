import { Module } from '@nestjs/common';
import { MenuItemsController } from '@/menu-items/menu-items.controller';
import { MenuItemsService } from '@/menu-items/menu-items.service';
import { RestaurantsModule } from '@/restaurants/restaurants.module';

@Module({
  imports: [RestaurantsModule],
  controllers: [MenuItemsController],
  providers: [MenuItemsService],
})
export class MenuItemsModule {}
