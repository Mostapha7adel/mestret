import { Type } from 'class-transformer';
import { IsArray, IsInt, Min } from 'class-validator';

export class ReorderMenuItemsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  restaurantId!: number;

  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  ids!: number[];
}

