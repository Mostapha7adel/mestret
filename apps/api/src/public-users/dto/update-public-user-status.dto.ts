import { PublicUserStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdatePublicUserStatusDto {
  @IsEnum(PublicUserStatus)
  status!: PublicUserStatus;
}

