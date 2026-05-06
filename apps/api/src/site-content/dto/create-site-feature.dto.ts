import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

const ALLOWED_ICONS = ['Map', 'Search', 'Tag'] as const;

export class CreateSiteFeatureDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  subtitle!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1200)
  description!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  imageUrl!: string;

  @IsString()
  @IsIn(ALLOWED_ICONS as unknown as string[])
  iconKey!: (typeof ALLOWED_ICONS)[number];

  @IsOptional()
  @IsBoolean()
  isReverse?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
