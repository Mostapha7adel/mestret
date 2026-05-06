import { PartialType } from '@nestjs/swagger';
import { CreateSitePricingPlanDto } from '@/site-content/dto/create-site-pricing-plan.dto';

export class UpdateSitePricingPlanDto extends PartialType(CreateSitePricingPlanDto) {}
