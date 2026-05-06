import { Body, Controller, Get, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PublicAuthService } from '@/public-auth/public-auth.service';
import { PublicLoginDto } from '@/public-auth/dto/public-login.dto';
import { PublicRefreshTokenDto } from '@/public-auth/dto/public-refresh-token.dto';
import { PublicRegisterDto } from '@/public-auth/dto/public-register.dto';
import { PublicJwtAuthGuard } from '@/common/guards/public-jwt-auth.guard';
import { UpdatePublicProfileDto } from '@/public-auth/dto/update-public-profile.dto';

@ApiTags('public-auth')
@Controller('public/auth')
export class PublicAuthController {
  constructor(private readonly publicAuthService: PublicAuthService) {}

  @Post('register')
  register(@Body() dto: PublicRegisterDto) {
    return this.publicAuthService.register({
      fullName: dto.fullName,
      email: dto.email,
      password: dto.password,
      phone: dto.phone,
    });
  }

  @Post('login')
  login(@Body() dto: PublicLoginDto) {
    return this.publicAuthService.login(dto.email, dto.password);
  }

  @Post('refresh')
  refresh(@Body() dto: PublicRefreshTokenDto) {
    return this.publicAuthService.refresh(dto.refreshToken);
  }

  @Post('logout')
  logout(@Body() dto: PublicRefreshTokenDto) {
    return this.publicAuthService.logout(dto.refreshToken);
  }

  @UseGuards(PublicJwtAuthGuard)
  @Get('me')
  me(@Req() req: { user: { sub: number } }) {
    return this.publicAuthService.getProfile(req.user.sub);
  }

  @UseGuards(PublicJwtAuthGuard)
  @Patch('me')
  updateMe(
    @Req() req: { user: { sub: number } },
    @Body() dto: UpdatePublicProfileDto,
  ) {
    return this.publicAuthService.updateProfile(req.user.sub, dto);
  }
}
