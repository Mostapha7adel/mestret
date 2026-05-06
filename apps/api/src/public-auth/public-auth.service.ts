import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '@/common/prisma/prisma.service';
import { UpdatePublicProfileDto } from '@/public-auth/dto/update-public-profile.dto';

interface PublicAuthPayload {
  sub: number;
  email: string;
}

@Injectable()
export class PublicAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private getAccessSecret() {
    return (
      this.configService.get<string>('PUBLIC_JWT_ACCESS_SECRET') ??
      this.configService.get<string>('JWT_ACCESS_SECRET', 'public_access_secret')
    );
  }

  private getRefreshSecret() {
    return (
      this.configService.get<string>('PUBLIC_JWT_REFRESH_SECRET') ??
      this.configService.get<string>('JWT_REFRESH_SECRET', 'public_refresh_secret')
    );
  }

  async register(params: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) {
    const existing = await this.prisma.publicUser.findUnique({
      where: { email: params.email.toLowerCase() },
    });

    if (existing && !existing.deletedAt) {
      throw new ConflictException('Email already in use');
    }

    const passwordHash = await bcrypt.hash(params.password, 12);
    const created = await this.prisma.publicUser.create({
      data: {
        fullName: params.fullName,
        email: params.email.toLowerCase(),
        passwordHash,
        phone: params.phone,
      },
    });

    return this.buildSession(created);
  }

  async login(email: string, password: string) {
    const user = await this.prisma.publicUser.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (
      !user ||
      user.deletedAt ||
      user.status === 'BLOCKED' ||
      !(await bcrypt.compare(password, user.passwordHash))
    ) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.buildSession(user);
  }

  async refresh(refreshToken: string) {
    const payload = await this.verifyRefreshToken(refreshToken);
    const token = await this.prisma.publicRefreshToken.findFirst({
      where: {
        publicUserId: payload.sub,
        revokedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!token || !(await bcrypt.compare(refreshToken, token.tokenHash))) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (token.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    await this.prisma.publicRefreshToken.update({
      where: { id: token.id },
      data: { revokedAt: new Date() },
    });

    const user = await this.prisma.publicUser.findUnique({
      where: { id: payload.sub },
    });

    if (!user || user.deletedAt || user.status === 'BLOCKED') {
      throw new UnauthorizedException('User no longer available');
    }

    return this.buildSession(user);
  }

  async logout(refreshToken: string) {
    if (!refreshToken) {
      throw new BadRequestException('refreshToken is required');
    }

    const activeTokens = await this.prisma.publicRefreshToken.findMany({
      where: { revokedAt: null },
    });

    for (const token of activeTokens) {
      const matches = await bcrypt.compare(refreshToken, token.tokenHash);
      if (matches) {
        await this.prisma.publicRefreshToken.update({
          where: { id: token.id },
          data: { revokedAt: new Date() },
        });
        return { success: true };
      }
    }

    return { success: true };
  }

  async getProfile(publicUserId: number) {
    const user = await this.prisma.publicUser.findUnique({
      where: { id: publicUserId },
    });

    if (!user || user.deletedAt) {
      throw new NotFoundException('User not found');
    }

    const [reviewsCount, recentReviews] = await Promise.all([
      this.prisma.restaurantReview.count({
        where: { publicUserId, deletedAt: null },
      }),
      this.prisma.restaurantReview.findMany({
        where: { publicUserId, deletedAt: null },
        include: {
          restaurant: {
            select: { name: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      coverImageUrl: user.coverImageUrl,
      location: user.location,
      bio: user.bio,
      status: user.status,
      createdAt: user.createdAt,
      stats: {
        reviews: reviewsCount,
        favorites: 0,
        visited: 0,
      },
      recentReviews: recentReviews.map((review) => ({
        id: review.id,
        restaurant: review.restaurant.name,
        rating: review.rating,
        comment: review.comment ?? '',
        date: review.createdAt,
      })),
      favoriteRestaurants: [],
    };
  }

  async updateProfile(publicUserId: number, dto: UpdatePublicProfileDto) {
    const existing = await this.prisma.publicUser.findUnique({
      where: { id: publicUserId },
    });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException('User not found');
    }

    if (dto.email && dto.email.toLowerCase() !== existing.email) {
      const duplicate = await this.prisma.publicUser.findUnique({
        where: { email: dto.email.toLowerCase() },
      });
      if (duplicate && duplicate.id !== publicUserId && !duplicate.deletedAt) {
        throw new ConflictException('Email already in use');
      }
    }

    const updated = await this.prisma.publicUser.update({
      where: { id: publicUserId },
      data: {
        fullName: dto.fullName,
        email: dto.email?.toLowerCase(),
        phone: dto.phone,
        location: dto.location,
        bio: dto.bio,
        avatarUrl: dto.avatarUrl,
        coverImageUrl: dto.coverImageUrl,
      },
    });

    return {
      id: updated.id,
      fullName: updated.fullName,
      email: updated.email,
      phone: updated.phone,
      avatarUrl: updated.avatarUrl,
      coverImageUrl: updated.coverImageUrl,
      location: updated.location,
      bio: updated.bio,
      status: updated.status,
      createdAt: updated.createdAt,
    };
  }

  private async buildSession(user: Prisma.PublicUserGetPayload<object>) {
    const payload: PublicAuthPayload = {
      sub: user.id,
      email: user.email,
    };

    const accessExpiresIn = this.configService.get<string>(
      'PUBLIC_JWT_ACCESS_EXPIRES_IN',
      '60m',
    ) as any;
    const refreshExpiresIn = this.configService.get<string>(
      'PUBLIC_JWT_REFRESH_EXPIRES_IN',
      '30d',
    ) as any;

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.getAccessSecret(),
        expiresIn: accessExpiresIn,
      }),
      this.jwtService.signAsync(payload, {
        secret: this.getRefreshSecret(),
        expiresIn: refreshExpiresIn,
      }),
    ]);

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    const refreshTtl = this.configService.get<string>('PUBLIC_JWT_REFRESH_EXPIRES_IN', '30d');

    const expiresAt = new Date();
    if (refreshTtl.endsWith('d')) {
      expiresAt.setDate(expiresAt.getDate() + Number(refreshTtl.replace('d', '')));
    } else {
      expiresAt.setDate(expiresAt.getDate() + 30);
    }

    await this.prisma.publicRefreshToken.create({
      data: {
        publicUserId: user.id,
        tokenHash: refreshTokenHash,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        coverImageUrl: user.coverImageUrl,
        location: user.location,
        bio: user.bio,
        status: user.status,
        createdAt: user.createdAt,
      },
    };
  }

  private async verifyRefreshToken(token: string): Promise<PublicAuthPayload> {
    try {
      return await this.jwtService.verifyAsync<PublicAuthPayload>(token, {
        secret: this.getRefreshSecret(),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
