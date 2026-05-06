import { Injectable, NotFoundException } from '@nestjs/common';
import { PartnerApplicationStatus, SupportTicketStatus } from '@prisma/client';
import { PrismaService } from '@/common/prisma/prisma.service';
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

type FooterQuickLink = {
  label: string;
  href: string;
  openInNewTab: boolean;
};

type FooterSocialLink = {
  name: string;
  href: string;
  iconKey?: string;
  imageUrl?: string;
  openInNewTab: boolean;
};

@Injectable()
export class SiteContentService {
  constructor(private readonly prisma: PrismaService) {}

  private parseJsonArray<T>(value: string | null | undefined): T[] {
    if (!value) return [];
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }

  private normalizeQuickLinks(
    rawLinks: Array<{
      label?: string;
      href?: string;
      openInNewTab?: boolean;
    }>,
  ): FooterQuickLink[] {
    return rawLinks
      .map((item) => ({
        label: (item.label ?? '').trim(),
        href: (item.href ?? '').trim(),
        openInNewTab: Boolean(item.openInNewTab),
      }))
      .filter((item) => item.label.length > 0 && item.href.length > 0);
  }

  private normalizeSocialLinks(
    rawLinks: Array<{
      name?: string;
      href?: string;
      iconKey?: string;
      imageUrl?: string;
      openInNewTab?: boolean;
    }>,
  ): FooterSocialLink[] {
    return rawLinks
      .map((item) => ({
        name: (item.name ?? '').trim(),
        href: (item.href ?? '').trim(),
        iconKey: item.iconKey?.trim() || undefined,
        imageUrl: item.imageUrl?.trim() || undefined,
        openInNewTab: Boolean(item.openInNewTab),
      }))
      .filter((item) => item.name.length > 0 && item.href.length > 0);
  }

  private mapLegacySocialLinks(content: {
    facebookUrl: string;
    instagramUrl: string;
    twitterUrl: string;
    tiktokUrl: string;
  }): FooterSocialLink[] {
    const candidates = [
      { name: 'Facebook', href: content.facebookUrl, iconKey: 'facebook' },
      { name: 'Instagram', href: content.instagramUrl, iconKey: 'instagram' },
      { name: 'X', href: content.twitterUrl, iconKey: 'twitter' },
      { name: 'TikTok', href: content.tiktokUrl, iconKey: 'tiktok' },
    ];

    return candidates
      .filter((item) => item.href && item.href !== '#')
      .map((item) => ({
        ...item,
        openInNewTab: true,
      }));
  }

  private mapContentForClient(content: any) {
    const quickLinks = this.normalizeQuickLinks(
      this.parseJsonArray<FooterQuickLink>(content.footerQuickLinksJson),
    );
    const fallbackQuickLinks =
      quickLinks.length > 0
        ? quickLinks
        : [
            { label: 'من نحن', href: '/about', openInNewTab: false },
            { label: 'الدعم الفني', href: '/support', openInNewTab: false },
          ];
    const parsedSocialLinks = this.normalizeSocialLinks(
      this.parseJsonArray<FooterSocialLink>(content.socialLinksJson),
    );
    const socialLinks =
      parsedSocialLinks.length > 0
        ? parsedSocialLinks
        : this.mapLegacySocialLinks(content);

    return {
      ...content,
      footerQuickLinks: fallbackQuickLinks,
      socialLinks,
    };
  }

  private async ensureContent() {
    return this.prisma.siteContent.upsert({
      where: { id: 1 },
      update: {},
      create: { id: 1 },
    });
  }

  async getHomeContent() {
    const [content, partners, howItWorksSteps, features, pricingPlans] =
      await Promise.all([
        this.ensureContent(),
        this.prisma.sitePartner.findMany({
          where: { deletedAt: null },
          orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
        }),
        this.prisma.siteHowItWorksStep.findMany({
          where: { deletedAt: null },
          orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
        }),
        this.prisma.siteFeature.findMany({
          where: { deletedAt: null },
          orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
        }),
        this.prisma.sitePricingPlan.findMany({
          where: { deletedAt: null },
          orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
        }),
      ]);

    return {
      content: this.mapContentForClient(content),
      partners,
      howItWorksSteps,
      features,
      pricingPlans,
    };
  }

  async updateContent(dto: UpdateSiteContentDto) {
    await this.ensureContent();
    const {
      footerQuickLinks,
      socialLinks,
      ...rest
    } = dto;

    const data: Record<string, unknown> = { ...rest };

    if (footerQuickLinks) {
      data.footerQuickLinksJson = JSON.stringify(
        this.normalizeQuickLinks(footerQuickLinks),
      );
    }

    if (socialLinks) {
      data.socialLinksJson = JSON.stringify(
        this.normalizeSocialLinks(socialLinks),
      );
    }

    const updated = await this.prisma.siteContent.update({
      where: { id: 1 },
      data,
    });
    return this.mapContentForClient(updated);
  }

  listPartners() {
    return this.prisma.sitePartner.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  }

  createPartner(dto: CreateSitePartnerDto) {
    return this.prisma.sitePartner.create({
      data: {
        name: dto.name,
        imageUrl: dto.imageUrl,
        offerText: dto.offerText,
        restaurantId: dto.restaurantId,
        sortOrder: dto.sortOrder ?? 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async updatePartner(id: number, dto: UpdateSitePartnerDto) {
    const existing = await this.prisma.sitePartner.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Partner not found');
    }

    return this.prisma.sitePartner.update({
      where: { id },
      data: {
        ...dto,
        restaurantId: dto.restaurantId === null ? null : dto.restaurantId,
      },
    });
  }

  async deletePartner(id: number) {
    const existing = await this.prisma.sitePartner.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Partner not found');
    }

    await this.prisma.sitePartner.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    return { success: true };
  }

  listHowItWorksSteps() {
    return this.prisma.siteHowItWorksStep.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  }

  createHowItWorksStep(dto: CreateSiteHowItWorksStepDto) {
    return this.prisma.siteHowItWorksStep.create({
      data: {
        title: dto.title,
        description: dto.description,
        iconKey: dto.iconKey,
        sortOrder: dto.sortOrder ?? 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async updateHowItWorksStep(id: number, dto: UpdateSiteHowItWorksStepDto) {
    const existing = await this.prisma.siteHowItWorksStep.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Step not found');
    }

    return this.prisma.siteHowItWorksStep.update({
      where: { id },
      data: dto,
    });
  }

  async deleteHowItWorksStep(id: number) {
    const existing = await this.prisma.siteHowItWorksStep.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Step not found');
    }

    await this.prisma.siteHowItWorksStep.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    return { success: true };
  }

  listFeatures() {
    return this.prisma.siteFeature.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  }

  createFeature(dto: CreateSiteFeatureDto) {
    return this.prisma.siteFeature.create({
      data: {
        title: dto.title,
        subtitle: dto.subtitle,
        description: dto.description,
        imageUrl: dto.imageUrl,
        iconKey: dto.iconKey,
        isReverse: dto.isReverse ?? false,
        sortOrder: dto.sortOrder ?? 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async updateFeature(id: number, dto: UpdateSiteFeatureDto) {
    const existing = await this.prisma.siteFeature.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Feature not found');
    }

    return this.prisma.siteFeature.update({
      where: { id },
      data: dto,
    });
  }

  async deleteFeature(id: number) {
    const existing = await this.prisma.siteFeature.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Feature not found');
    }

    await this.prisma.siteFeature.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    return { success: true };
  }

  listPricingPlans() {
    return this.prisma.sitePricingPlan.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  }

  createPricingPlan(dto: CreateSitePricingPlanDto) {
    return this.prisma.sitePricingPlan.create({
      data: {
        name: dto.name,
        subtitle: dto.subtitle,
        priceSar: dto.priceSar,
        billingCycle: dto.billingCycle ?? 'MONTHLY',
        features: dto.features,
        ctaText: dto.ctaText ?? 'اشترك الآن',
        sortOrder: dto.sortOrder ?? 0,
        isFeatured: dto.isFeatured ?? false,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async updatePricingPlan(id: number, dto: UpdateSitePricingPlanDto) {
    const existing = await this.prisma.sitePricingPlan.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Pricing plan not found');
    }

    return this.prisma.sitePricingPlan.update({
      where: { id },
      data: dto,
    });
  }

  async deletePricingPlan(id: number) {
    const existing = await this.prisma.sitePricingPlan.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Pricing plan not found');
    }

    await this.prisma.sitePricingPlan.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    return { success: true };
  }

  listSupportTickets() {
    return this.prisma.supportTicket.findMany({
      orderBy: [{ createdAt: 'desc' }],
    });
  }

  async updateSupportTicket(id: number, dto: UpdateSupportTicketStatusDto) {
    const existing = await this.prisma.supportTicket.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Support ticket not found');
    }

    return this.prisma.supportTicket.update({
      where: { id },
      data: {
        status: dto.status,
        notes: dto.notes,
        resolvedAt:
          dto.status === SupportTicketStatus.RESOLVED ||
          dto.status === SupportTicketStatus.CLOSED
            ? new Date()
            : null,
      },
    });
  }

  listPartnerApplications() {
    return this.prisma.partnerApplication.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        businessName: true,
        businessType: true,
        city: true,
        address: true,
        status: true,
        notes: true,
        userId: true,
        restaurantId: true,
        createdAt: true,
        updatedAt: true,
        reviewedAt: true,
        plan: true,
      },
      orderBy: [{ createdAt: 'desc' }],
    });
  }

  async updatePartnerApplication(
    id: number,
    dto: UpdatePartnerApplicationStatusDto,
  ) {
    const existing = await this.prisma.partnerApplication.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Partner application not found');
    }

    const updated = await this.prisma.partnerApplication.update({
      where: { id },
      data: {
        status: dto.status,
        notes: dto.notes,
        reviewedAt: new Date(),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        businessName: true,
        businessType: true,
        city: true,
        address: true,
        status: true,
        notes: true,
        userId: true,
        restaurantId: true,
        createdAt: true,
        updatedAt: true,
        reviewedAt: true,
        plan: true,
      },
    });

    if (updated.userId) {
      await this.prisma.user.update({
        where: { id: updated.userId },
        data: {
          status:
            updated.status === PartnerApplicationStatus.REJECTED
              ? 'BLOCKED'
              : 'ACTIVE',
        },
      });
    }

    if (updated.restaurantId) {
      await this.prisma.restaurant.update({
        where: { id: updated.restaurantId },
        data: {
          status:
            updated.status === PartnerApplicationStatus.REJECTED
              ? 'INACTIVE'
              : 'ACTIVE',
        },
      });
    }

    return updated;
  }
}
