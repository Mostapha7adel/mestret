import { IsString } from 'class-validator';

export class PublicRefreshTokenDto {
  @IsString()
  refreshToken!: string;
}

