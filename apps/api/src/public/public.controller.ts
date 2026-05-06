import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PublicJwtAuthGuard } from '@/common/guards/public-jwt-auth.guard';
import { CreatePartnerApplicationDto } from '@/public/dto/create-partner-application.dto';
import { CreateRestaurantReviewDto } from '@/public/dto/create-restaurant-review.dto';
import { CreateSupportTicketDto } from '@/public/dto/create-support-ticket.dto';
import { PublicRestaurantsQueryDto } from '@/public/dto/public-restaurants-query.dto';
import { PublicService } from '@/public/public.service';

@ApiTags('public')
@Controller('public')
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get()
  index() {
    return {
      service: 'Mestric Public API',
      endpoints: {
        restaurants: '/api/v1/public/restaurants',
        restaurantDetails: '/api/v1/public/restaurants/:id',
        homeContent: '/api/v1/public/content/home',
        aboutContent: '/api/v1/public/content/about',
        pricingContent: '/api/v1/public/content/pricing',
        restaurantReviews: '/api/v1/public/restaurants/:id/reviews',
        supportTickets: '/api/v1/public/support-tickets',
        partnerApplications: '/api/v1/public/partner-applications',
        authRegister: '/api/v1/public/auth/register',
        authLogin: '/api/v1/public/auth/login',
      },
    };
  }

  @Get('restaurants')
  listRestaurants(@Query() query: PublicRestaurantsQueryDto) {
    return this.publicService.listRestaurants(query);
  }

  @Get('restaurants/:id')
  getRestaurantDetails(@Param('id', ParseIntPipe) id: number) {
    return this.publicService.getRestaurantDetails(id);
  }

  @Get('restaurants/:id/reviews')
  getRestaurantReviews(@Param('id', ParseIntPipe) id: number) {
    return this.publicService.listRestaurantReviews(id);
  }

  @UseGuards(PublicJwtAuthGuard)
  @Post('restaurants/:id/reviews')
  createRestaurantReview(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { sub: number } },
    @Body() dto: CreateRestaurantReviewDto,
  ) {
    return this.publicService.createOrUpdateRestaurantReview(id, req.user.sub, dto);
  }

  @Get('content/home')
  getHomeContent() {
    return this.publicService.getHomeContent();
  }

  @Get('content/about')
  getAboutContent() {
    return this.publicService.getAboutContent();
  }

  @Get('content/pricing')
  getPricingContent() {
    return this.publicService.getPricingContent();
  }

  @Post('support-tickets')
  createSupportTicket(@Body() dto: CreateSupportTicketDto) {
    return this.publicService.createSupportTicket(dto);
  }

  @Post('partner-applications')
  createPartnerApplication(@Body() dto: CreatePartnerApplicationDto) {
    return this.publicService.createPartnerApplication(dto);
  }
}
