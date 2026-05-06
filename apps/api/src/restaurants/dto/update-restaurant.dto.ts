import { PartialType } from '@nestjs/swagger';
import { RestaurantStatus } from '@prisma/client';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateRestaurantDto } from '@/restaurants/dto/create-restaurant.dto';

export class UpdateRestaurantDto extends PartialType(CreateRestaurantDto) {
  @IsOptional()
  @IsEnum(RestaurantStatus)
  status?: RestaurantStatus;
}
