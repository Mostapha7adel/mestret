import { AuthGuard } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';

export interface AuthenticatedPublicUser {
  sub: number;
  email: string;
}

@Injectable()
export class PublicJwtAuthGuard extends AuthGuard('public-jwt') {}

