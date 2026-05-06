import { PartialType } from '@nestjs/swagger';
import { CreateOfferDto } from '@/offers/dto/create-offer.dto';

export class UpdateOfferDto extends PartialType(CreateOfferDto) {}
