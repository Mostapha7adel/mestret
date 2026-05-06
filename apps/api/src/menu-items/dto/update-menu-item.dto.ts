import { PartialType } from '@nestjs/swagger';
import { CreateMenuItemDto } from '@/menu-items/dto/create-menu-item.dto';

export class UpdateMenuItemDto extends PartialType(CreateMenuItemDto) {}
