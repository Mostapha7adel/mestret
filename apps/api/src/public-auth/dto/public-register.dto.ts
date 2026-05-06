import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class PublicRegisterDto {
  @IsString()
  fullName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsOptional()
  @IsString()
  phone?: string;
}

