import { Type } from 'class-transformer';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateAdDto {
  @IsString()
  title!: string;

  @IsString()
  type!: string;

  @IsString()
  placement!: string;

  @IsString()
  sponsor!: string;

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
