import {
  Body,
  Controller,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CampaignType } from '@prisma/client';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '@/common/guards/jwt-auth.guard';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CampaignApprovalsService } from '@/campaign-approvals/campaign-approvals.service';
import { DecisionDto } from '@/campaign-approvals/dto/decision.dto';

@ApiTags('campaign-approvals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('campaign-approvals')
export class CampaignApprovalsController {
  constructor(private readonly approvalsService: CampaignApprovalsService) {}

  @Post(':type/:id/submit')
  submit(
    @Param('type', new ParseEnumPipe(CampaignType)) type: CampaignType,
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.approvalsService.submit(type, id, user);
  }

  @Post(':type/:id/approve')
  approve(
    @Param('type', new ParseEnumPipe(CampaignType)) type: CampaignType,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: DecisionDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.approvalsService.approve(type, id, user, dto.reason);
  }

  @Post(':type/:id/reject')
  reject(
    @Param('type', new ParseEnumPipe(CampaignType)) type: CampaignType,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: DecisionDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.approvalsService.reject(type, id, user, dto.reason);
  }
}
