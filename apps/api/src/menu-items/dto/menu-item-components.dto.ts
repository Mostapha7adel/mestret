import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsIn,
  IsMilitaryTime,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { DayOfWeek } from '@prisma/client';

export class MenuItemVariantDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @Type(() => Number)
  @IsNumber()
  priceDelta!: number;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class MenuItemExtraOptionDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @Type(() => Number)
  @IsNumber()
  priceDelta!: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class MenuItemExtraGroupDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsBoolean()
  required?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minSelect?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxSelect?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => MenuItemExtraOptionDto)
  options!: MenuItemExtraOptionDto[];
}

export class MenuItemAvailabilityDto {
  @IsEnum(DayOfWeek)
  dayOfWeek!: DayOfWeek;

  @IsString()
  @IsMilitaryTime()
  startTime!: string;

  @IsString()
  @IsMilitaryTime()
  endTime!: string;
}

export class MenuItemBulkUpdateDto {
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  ids!: number[];

  @IsString()
  @IsIn(['SET_STATUS', 'SET_CATEGORY', 'INCREASE_PRICE_PERCENT', 'DECREASE_PRICE_PERCENT'])
  action!: 'SET_STATUS' | 'SET_CATEGORY' | 'INCREASE_PRICE_PERCENT' | 'DECREASE_PRICE_PERCENT';

  @IsOptional()
  @IsString()
  status?: 'AVAILABLE' | 'UNAVAILABLE';

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1000)
  percent?: number;
}
