import { Type } from 'class-transformer';
import {
  IsDateString,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateOfferDto {
  @IsString()
  title!: string;

  @IsString()
  code!: string;

  @IsString()
  type!: string;

  @IsString()
  value!: string;

  @IsString()
  target!: string;

  @IsOptional()
  @Type(() => Number)
  restaurantId?: number;

  @IsOptional()
  @IsDateString()
  startAt?: string;

  @IsOptional()
  @IsDateString()
  endAt?: string;
}
