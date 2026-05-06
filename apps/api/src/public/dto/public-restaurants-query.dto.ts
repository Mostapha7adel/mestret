import { Transform } from 'class-transformer';
import { IsBooleanString, IsEnum, IsIn, IsInt, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { BusinessType, RestaurantStatus } from '@prisma/client';

export class PublicRestaurantsQueryDto {
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number = 20;

  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  cuisine?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsEnum(BusinessType)
  type?: BusinessType;

  @IsOptional()
  @IsBooleanString()
  featured?: string;

  @IsOptional()
  @IsIn(['ALL', RestaurantStatus.ACTIVE, RestaurantStatus.INACTIVE])
  status?: 'ALL' | RestaurantStatus;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  lat?: number;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  lng?: number;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  @Min(0.1)
  @Max(100)
  radiusKm?: number;

  @IsOptional()
  @IsIn(['rating', 'newest', 'nearest'])
  sort?: 'rating' | 'newest' | 'nearest' = 'rating';
}
