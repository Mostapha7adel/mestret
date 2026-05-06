import { PartialType } from '@nestjs/swagger';
import { CreateAdDto } from '@/ads/dto/create-ad.dto';

export class UpdateAdDto extends PartialType(CreateAdDto) {}
