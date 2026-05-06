import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from '@/common/prisma/prisma.module';
import { PublicAuthController } from '@/public-auth/public-auth.controller';
import { PublicAuthService } from '@/public-auth/public-auth.service';
import { PublicJwtStrategy } from '@/public-auth/strategies/public-jwt.strategy';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret:
          configService.get<string>('PUBLIC_JWT_ACCESS_SECRET') ??
          configService.get<string>('JWT_ACCESS_SECRET', 'public_access_secret'),
        signOptions: {
          expiresIn: configService.get<string>(
            'PUBLIC_JWT_ACCESS_EXPIRES_IN',
            '60m',
          ) as any,
        },
      }),
    }),
  ],
  controllers: [PublicAuthController],
  providers: [PublicAuthService, PublicJwtStrategy],
})
export class PublicAuthModule {}
