import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ApprovalDecisionStatus,
  CampaignStatus,
  CampaignType,
} from '@prisma/client';
import type { AuthenticatedUser } from '@/common/guards/jwt-auth.guard';
import { PrismaService } from '@/common/prisma/prisma.service';
import { isAdminRole } from '@/common/constants/roles';
import { AdsService } from '@/ads/ads.service';
import { OffersService } from '@/offers/offers.service';

@Injectable()
export class CampaignApprovalsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly offersService: OffersService,
    private readonly adsService: AdsService,
  ) {}

  async submit(type: CampaignType, id: number, user: AuthenticatedUser) {
    if (type === CampaignType.OFFER) {
      const offer = await this.offersService.findById(id);
      if (!offer || offer.deletedAt) throw new NotFoundException('Offer not found');
      if (
        offer.createdById !== user.sub &&
        !isAdminRole(user.role)
      ) {
        throw new ForbiddenException('Cannot submit this offer');
      }
      if (offer.status !== CampaignStatus.DRAFT) {
        throw new BadRequestException('Only draft offers can be submitted');
      }

      await this.offersService.setStatus(id, CampaignStatus.PENDING_APPROVAL);
      return this.prisma.campaignApproval.create({
        data: {
          type,
          offerId: id,
          submittedById: user.sub,
          status: ApprovalDecisionStatus.PENDING,
        },
      });
    }

    const ad = await this.adsService.findById(id);
    if (!ad || ad.deletedAt) throw new NotFoundException('Ad not found');
    if (ad.createdById !== user.sub && !isAdminRole(user.role)) {
      throw new ForbiddenException('Cannot submit this ad');
    }
    if (ad.status !== CampaignStatus.DRAFT) {
      throw new BadRequestException('Only draft ads can be submitted');
    }

    await this.adsService.setStatus(id, CampaignStatus.PENDING_APPROVAL);
    return this.prisma.campaignApproval.create({
      data: {
        type,
        adCampaignId: id,
        submittedById: user.sub,
        status: ApprovalDecisionStatus.PENDING,
      },
    });
  }

  async approve(type: CampaignType, id: number, user: AuthenticatedUser, reason?: string) {
    this.assertAdmin(user);
    const pendingApproval = await this.findPendingApproval(type, id);
    if (!pendingApproval) {
      throw new NotFoundException('Pending approval not found');
    }

    await this.prisma.campaignApproval.update({
      where: { id: pendingApproval.id },
      data: {
        status: ApprovalDecisionStatus.APPROVED,
        reason,
        reviewerId: user.sub,
        reviewedAt: new Date(),
      },
    });

    if (type === CampaignType.OFFER) {
      await this.offersService.setStatus(id, CampaignStatus.APPROVED);
    } else {
      await this.adsService.setStatus(id, CampaignStatus.APPROVED);
    }

    return { success: true };
  }

  async reject(type: CampaignType, id: number, user: AuthenticatedUser, reason?: string) {
    this.assertAdmin(user);
    if (!reason?.trim()) {
      throw new BadRequestException('Rejection reason is required');
    }
    const pendingApproval = await this.findPendingApproval(type, id);
    if (!pendingApproval) {
      throw new NotFoundException('Pending approval not found');
    }

    await this.prisma.campaignApproval.update({
      where: { id: pendingApproval.id },
      data: {
        status: ApprovalDecisionStatus.REJECTED,
        reason,
        reviewerId: user.sub,
        reviewedAt: new Date(),
      },
    });

    if (type === CampaignType.OFFER) {
      await this.offersService.setStatus(id, CampaignStatus.REJECTED);
    } else {
      await this.adsService.setStatus(id, CampaignStatus.REJECTED);
    }

    return { success: true };
  }

  private assertAdmin(user: AuthenticatedUser) {
    if (!isAdminRole(user.role)) {
      throw new ForbiddenException('Only admin can review campaigns');
    }
  }

  private findPendingApproval(type: CampaignType, id: number) {
    return this.prisma.campaignApproval.findFirst({
      where: {
        type,
        status: ApprovalDecisionStatus.PENDING,
        ...(type === CampaignType.OFFER ? { offerId: id } : { adCampaignId: id }),
      },
      orderBy: { submittedAt: 'desc' },
    });
  }
}
