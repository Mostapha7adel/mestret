import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { PartnerApplicationStatus } from '@prisma/client';

export class UpdatePartnerApplicationStatusDto {
  @IsEnum(PartnerApplicationStatus)
  status!: PartnerApplicationStatus;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
