import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

interface PublicJwtPayload {
  sub: number;
  email: string;
}

@Injectable()
export class PublicJwtStrategy extends PassportStrategy(Strategy, 'public-jwt') {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('PUBLIC_JWT_ACCESS_SECRET') ??
        configService.get<string>('JWT_ACCESS_SECRET', 'public_access_secret'),
    });
  }

  validate(payload: PublicJwtPayload) {
    return payload;
  }
}

