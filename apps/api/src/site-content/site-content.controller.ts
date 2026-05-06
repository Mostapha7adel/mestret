import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { Roles } from '@/common/decorators/roles.decorator';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CreateSiteFeatureDto } from '@/site-content/dto/create-site-feature.dto';
import { CreateSiteHowItWorksStepDto } from '@/site-content/dto/create-site-how-it-works-step.dto';
import { CreateSitePartnerDto } from '@/site-content/dto/create-site-partner.dto';
import { CreateSitePricingPlanDto } from '@/site-content/dto/create-site-pricing-plan.dto';
import { UpdatePartnerApplicationStatusDto } from '@/site-content/dto/update-partner-application-status.dto';
import { UpdateSiteContentDto } from '@/site-content/dto/update-site-content.dto';
import { UpdateSiteFeatureDto } from '@/site-content/dto/update-site-feature.dto';
import { UpdateSiteHowItWorksStepDto } from '@/site-content/dto/update-site-how-it-works-step.dto';
import { UpdateSitePartnerDto } from '@/site-content/dto/update-site-partner.dto';
import { UpdateSitePricingPlanDto } from '@/site-content/dto/update-site-pricing-plan.dto';
import { UpdateSupportTicketStatusDto } from '@/site-content/dto/update-support-ticket-status.dto';
import { SiteContentService } from '@/site-content/site-content.service';

@ApiTags('site-content')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Roles('SUPER_ADMIN')
@Controller('site-content')
export class SiteContentController {
  constructor(private readonly siteContentService: SiteContentService) {}

  @Get('home')
  getHomeContent() {
    return this.siteContentService.getHomeContent();
  }

  @Patch('home')
  updateContent(@Body() dto: UpdateSiteContentDto) {
    return this.siteContentService.updateContent(dto);
  }

  @Post('upload-image')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const uploadRoot = join(process.cwd(), 'uploads');
          mkdirSync(uploadRoot, { recursive: true });
          cb(null, uploadRoot);
        },
        filename: (_req, file, cb) => {
          const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `${suffix}${extname(file.originalname)}`);
        },
      }),
      limits: { fileSize: 20 * 1024 * 1024 },
    }),
  )
  uploadImage(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      return { message: 'file is required' };
    }
    return {
      fileName: file.filename,
      url: `/uploads/${file.filename}`,
      mimeType: file.mimetype,
      size: file.size,
    };
  }

  @Get('partners')
  listPartners() {
    return this.siteContentService.listPartners();
  }

  @Post('partners')
  createPartner(@Body() dto: CreateSitePartnerDto) {
    return this.siteContentService.createPartner(dto);
  }

  @Patch('partners/:id')
  updatePartner(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSitePartnerDto,
  ) {
    return this.siteContentService.updatePartner(id, dto);
  }

  @Delete('partners/:id')
  deletePartner(@Param('id', ParseIntPipe) id: number) {
    return this.siteContentService.deletePartner(id);
  }

  @Get('how-it-works')
  listHowItWorksSteps() {
    return this.siteContentService.listHowItWorksSteps();
  }

  @Post('how-it-works')
  createHowItWorksStep(@Body() dto: CreateSiteHowItWorksStepDto) {
    return this.siteContentService.createHowItWorksStep(dto);
  }

  @Patch('how-it-works/:id')
  updateHowItWorksStep(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSiteHowItWorksStepDto,
  ) {
    return this.siteContentService.updateHowItWorksStep(id, dto);
  }

  @Delete('how-it-works/:id')
  deleteHowItWorksStep(@Param('id', ParseIntPipe) id: number) {
    return this.siteContentService.deleteHowItWorksStep(id);
  }

  @Get('features')
  listFeatures() {
    return this.siteContentService.listFeatures();
  }

  @Post('features')
  createFeature(@Body() dto: CreateSiteFeatureDto) {
    return this.siteContentService.createFeature(dto);
  }

  @Patch('features/:id')
  updateFeature(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSiteFeatureDto,
  ) {
    return this.siteContentService.updateFeature(id, dto);
  }

  @Delete('features/:id')
  deleteFeature(@Param('id', ParseIntPipe) id: number) {
    return this.siteContentService.deleteFeature(id);
  }

  @Get('pricing-plans')
  listPricingPlans() {
    return this.siteContentService.listPricingPlans();
  }

  @Post('pricing-plans')
  createPricingPlan(@Body() dto: CreateSitePricingPlanDto) {
    return this.siteContentService.createPricingPlan(dto);
  }

  @Patch('pricing-plans/:id')
  updatePricingPlan(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSitePricingPlanDto,
  ) {
    return this.siteContentService.updatePricingPlan(id, dto);
  }

  @Delete('pricing-plans/:id')
  deletePricingPlan(@Param('id', ParseIntPipe) id: number) {
    return this.siteContentService.deletePricingPlan(id);
  }

  @Get('support-tickets')
  listSupportTickets() {
    return this.siteContentService.listSupportTickets();
  }

  @Patch('support-tickets/:id')
  updateSupportTicket(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSupportTicketStatusDto,
  ) {
    return this.siteContentService.updateSupportTicket(id, dto);
  }

  @Get('partner-applications')
  listPartnerApplications() {
    return this.siteContentService.listPartnerApplications();
  }

  @Patch('partner-applications/:id')
  updatePartnerApplication(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePartnerApplicationStatusDto,
  ) {
    return this.siteContentService.updatePartnerApplication(id, dto);
  }
}
