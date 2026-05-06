import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  MenuItemStatus,
  PartnerApplicationStatus,
  Prisma,
  RestaurantStatus,
  RoleName,
} from '@prisma/client';
import { basename } from 'node:path';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '@/common/prisma/prisma.service';
import { CreatePartnerApplicationDto } from '@/public/dto/create-partner-application.dto';
import { CreateRestaurantReviewDto } from '@/public/dto/create-restaurant-review.dto';
import { CreateSupportTicketDto } from '@/public/dto/create-support-ticket.dto';
import { PublicRestaurantsQueryDto } from '@/public/dto/public-restaurants-query.dto';

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function distanceKm(
  originLat: number,
  originLng: number,
  targetLat: number,
  targetLng: number,
) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(targetLat - originLat);
  const dLng = toRadians(targetLng - originLng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(originLat)) *
      Math.cos(toRadians(targetLat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

@Injectable()
export class PublicService {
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
  ) {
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
  ) {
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

  private async recalculateRestaurantRating(
    restaurantId: number,
    tx: Prisma.TransactionClient,
  ) {
    const stats = await tx.restaurantReview.aggregate({
      where: { restaurantId, deletedAt: null },
      _avg: { rating: true },
      _count: { id: true },
    });

    const averageRating =
      stats._count.id > 0 ? Number((stats._avg.rating ?? 0).toFixed(2)) : 0;
    await tx.restaurant.update({
      where: { id: restaurantId },
      data: { rating: averageRating },
    });

    return { averageRating, totalReviews: stats._count.id };
  }

  async getHomeContent() {
    const [content, partners, steps, features, pricingPlans] = await Promise.all([
      this.prisma.siteContent.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1 },
      }),
      this.prisma.sitePartner.findMany({
        where: { deletedAt: null, isActive: true },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
        include: {
          restaurant: {
            include: {
              media: {
                where: { deletedAt: null },
                orderBy: { createdAt: 'desc' },
                take: 1,
              },
            },
          },
        },
      }),
      this.prisma.siteHowItWorksStep.findMany({
        where: { deletedAt: null, isActive: true },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      this.prisma.siteFeature.findMany({
        where: { deletedAt: null, isActive: true },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      this.prisma.sitePricingPlan.findMany({
        where: { deletedAt: null, isActive: true },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
    ]);

    const mappedPartners = partners.map((partner) => {
      const restaurantCover = partner.restaurant?.media[0]
        ? `/uploads/${basename(partner.restaurant.media[0].filePath)}`
        : null;
      return {
        id: partner.id,
        name: partner.name,
        imageUrl: restaurantCover ?? partner.imageUrl,
        offerText: partner.offerText,
        restaurantId: partner.restaurantId,
      };
    });

    const fallbackPartners =
      mappedPartners.length > 0
        ? mappedPartners
        : (
            await this.prisma.restaurant.findMany({
              where: { deletedAt: null, status: RestaurantStatus.ACTIVE },
              include: {
                media: {
                  where: { deletedAt: null },
                  orderBy: { createdAt: 'desc' },
                  take: 1,
                },
              },
              orderBy: [{ isFeatured: 'desc' }, { rating: 'desc' }, { createdAt: 'desc' }],
              take: 6,
            })
          ).map((restaurant) => ({
            id: restaurant.id,
            name: restaurant.name,
            imageUrl: restaurant.media[0]
              ? `/uploads/${basename(restaurant.media[0].filePath)}`
              : 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
            offerText: restaurant.primaryOfferText || 'عرض خاص',
            restaurantId: restaurant.id,
          }));

    const fallbackFeatures =
      features.length > 0
        ? features
        : [
            {
              id: 1,
              title: 'خريطة تفاعلية ومباشرة',
              subtitle: 'لا تضيع وقتك في البحث',
              description:
                'اكتشف المطاعم والكافيهات المحيطة بك فوراً عبر خريطة حية واستفد من الاتجاهات الدقيقة.',
              imageUrl:
                'https://images.unsplash.com/photo-1720135885007-454165745e21?crop=entropy&cs=tinysrgb&fit=max&fm=jpg',
              iconKey: 'Map',
              isReverse: false,
              sortOrder: 1,
            },
            {
              id: 2,
              title: 'بحث ذكي وفلاتر متقدمة',
              subtitle: 'ماذا تشتهي اليوم؟',
              description:
                'استخدم البحث الذكي للوصول للمكان المناسب حسب التصنيف أو المسافة أو العرض.',
              imageUrl:
                'https://images.unsplash.com/photo-1557301276-18c1bc4b70be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg',
              iconKey: 'Search',
              isReverse: true,
              sortOrder: 2,
            },
            {
              id: 3,
              title: 'عروض حصرية وخصومات',
              subtitle: 'وفر في كل وجبة',
              description:
                'استمتع بخصومات مستمرة وتابع أفضل العروض المحدثة من المطاعم والكافيهات القريبة.',
              imageUrl:
                'https://images.unsplash.com/photo-1773898203614-e9234f180705?crop=entropy&cs=tinysrgb&fit=max&fm=jpg',
              iconKey: 'Tag',
              isReverse: false,
              sortOrder: 3,
            },
          ];

    const contentAny = content as any;
    const quickLinks = this.normalizeQuickLinks(
      this.parseJsonArray<{
        label?: string;
        href?: string;
        openInNewTab?: boolean;
      }>(contentAny.footerQuickLinksJson),
    );
    const fallbackQuickLinks =
      quickLinks.length > 0
        ? quickLinks
        : [
            { label: 'من نحن', href: '/about', openInNewTab: false },
            { label: 'الدعم الفني', href: '/support', openInNewTab: false },
          ];
    const socialLinks = this.normalizeSocialLinks(
      this.parseJsonArray<{
        name?: string;
        href?: string;
        iconKey?: string;
        imageUrl?: string;
        openInNewTab?: boolean;
      }>(contentAny.socialLinksJson),
    );
    const fallbackSocialLinks =
      socialLinks.length > 0
        ? socialLinks
        : this.normalizeSocialLinks([
            { name: 'Facebook', href: content.facebookUrl, iconKey: 'facebook', openInNewTab: true },
            { name: 'Instagram', href: content.instagramUrl, iconKey: 'instagram', openInNewTab: true },
            { name: 'X', href: content.twitterUrl, iconKey: 'twitter', openInNewTab: true },
            { name: 'TikTok', href: content.tiktokUrl, iconKey: 'tiktok', openInNewTab: true },
          ]);

    return {
      hero: {
        title: content.heroTitle,
        highlight: content.heroHighlight,
        description: content.heroDescription,
        imageUrl: content.heroImageUrl,
        cardImageUrl: content.heroCardImageUrl,
        primaryCtaText: content.heroPrimaryCtaText,
        secondaryCtaText: content.heroSecondaryCtaText,
      },
      features: {
        title: content.featuresTitle,
        highlight: content.featuresHighlight,
        subtitle: content.featuresSubtitle,
        items: fallbackFeatures.map((item) => ({
          id: item.id,
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
          imageUrl: item.imageUrl,
          iconKey: item.iconKey,
          isReverse: item.isReverse,
          sortOrder: item.sortOrder,
        })),
      },
      partners: {
        title: content.partnersTitle,
        subtitle: content.partnersSubtitle,
        items: fallbackPartners,
      },
      howItWorks: {
        title: content.howItWorksTitle,
        subtitle: content.howItWorksSubtitle,
        ctaText: content.howItWorksCtaText,
        steps: steps.map((step) => ({
          id: step.id,
          title: step.title,
          description: step.description,
          iconKey: step.iconKey,
        })),
      },
      about: {
        title: content.aboutTitle,
        subtitle: content.aboutSubtitle,
        storyTitle: content.aboutStoryTitle,
        storyBody: content.aboutStoryBody,
        ctaText: content.aboutCtaText,
        heroImageUrl: content.aboutHeroImageUrl,
      },
      footer: {
        brandName: content.footerBrandName,
        description: content.footerDescription,
        address: content.footerAddress,
        email: content.footerEmail,
        phone: content.footerPhone,
        quickLinks: fallbackQuickLinks,
        socialLinks: fallbackSocialLinks,
        social: {
          facebook: content.facebookUrl,
          instagram: content.instagramUrl,
          twitter: content.twitterUrl,
          tiktok: content.tiktokUrl,
        },
      },
      support: {
        title: content.supportTitle,
        subtitle: content.supportSubtitle,
      },
      pricing: {
        title: content.pricingTitle,
        subtitle: content.pricingSubtitle,
        plans: pricingPlans.map((plan) => ({
          id: plan.id,
          name: plan.name,
          subtitle: plan.subtitle,
          priceSar: Number(plan.priceSar),
          billingCycle: plan.billingCycle,
          features: plan.features,
          ctaText: plan.ctaText,
          isFeatured: plan.isFeatured,
        })),
      },
      partnerJoin: {
        title: content.partnerJoinTitle,
        subtitle: content.partnerJoinSubtitle,
      },
    };
  }

  async listRestaurants(query: PublicRestaurantsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;
    const radiusKm = query.radiusKm ?? 20;

    const where: Prisma.RestaurantWhereInput = {
      deletedAt: null,
      ...(query.status && query.status !== 'ALL'
        ? { status: query.status as RestaurantStatus }
        : {}),
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: 'insensitive' } },
              { cuisine: { contains: query.q, mode: 'insensitive' } },
              { country: { contains: query.q, mode: 'insensitive' } },
              { address: { contains: query.q, mode: 'insensitive' } },
              { primaryOfferText: { contains: query.q, mode: 'insensitive' } },
              { openingHours: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(query.cuisine
        ? { cuisine: { contains: query.cuisine, mode: 'insensitive' } }
        : {}),
      ...(query.country
        ? { country: { contains: query.country, mode: 'insensitive' } }
        : {}),
      ...(query.type ? { businessType: query.type } : {}),
      ...(query.featured === 'true' ? { isFeatured: true } : {}),
    };

    const hasGeoFilter = Number.isFinite(query.lat) && Number.isFinite(query.lng);
    if (hasGeoFilter) {
      const latDelta = radiusKm / 111;
      const lngDelta = radiusKm / (111 * Math.max(0.2, Math.cos(toRadians(query.lat!))));
      where.latitude = { gte: query.lat! - latDelta, lte: query.lat! + latDelta };
      where.longitude = { gte: query.lng! - lngDelta, lte: query.lng! + lngDelta };
    }

    const rows = await this.prisma.restaurant.findMany({
      where,
      include: {
        media: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        menuItems: {
          where: {
            deletedAt: null,
            status: MenuItemStatus.AVAILABLE,
            isOutOfStock: false,
          },
          select: { id: true },
        },
      },
      orderBy:
        query.sort === 'newest'
          ? { createdAt: 'desc' }
          : [{ isFeatured: 'desc' }, { rating: 'desc' }, { createdAt: 'desc' }],
      take: hasGeoFilter ? 400 : limit,
      skip: hasGeoFilter ? 0 : skip,
    });

    const mapped = rows
      .map((restaurant) => {
        const distance =
          hasGeoFilter &&
          restaurant.latitude !== null &&
          restaurant.longitude !== null &&
          query.lat !== undefined &&
          query.lng !== undefined
            ? distanceKm(query.lat, query.lng, restaurant.latitude, restaurant.longitude)
            : null;

        return {
          id: restaurant.id,
          name: restaurant.name,
          cuisine: restaurant.cuisine,
          country: restaurant.country,
          address: restaurant.address,
          rating: restaurant.rating,
          status: restaurant.status,
          isFeatured: restaurant.isFeatured,
          latitude: restaurant.latitude,
          longitude: restaurant.longitude,
          website: restaurant.website,
          phone: restaurant.phone,
          businessType: restaurant.businessType,
          priceTier: restaurant.priceTier,
          openingHours: restaurant.openingHours,
          openingTime: (restaurant as any).openingTime ?? null,
          closingTime: (restaurant as any).closingTime ?? null,
          primaryOfferText: restaurant.primaryOfferText,
          coverImageUrl: restaurant.media[0]
            ? `/uploads/${basename(restaurant.media[0].filePath)}`
            : null,
          availableMenuItems: restaurant.menuItems.length,
          distanceKm: distance !== null ? Number(distance.toFixed(2)) : null,
        };
      })
      .filter((restaurant) => {
        if (!hasGeoFilter || restaurant.distanceKm === null) return true;
        return restaurant.distanceKm <= radiusKm;
      });

    if (hasGeoFilter && query.sort === 'nearest') {
      mapped.sort(
        (left, right) =>
          (left.distanceKm ?? Number.POSITIVE_INFINITY) -
          (right.distanceKm ?? Number.POSITIVE_INFINITY),
      );
    }

    const total = hasGeoFilter ? mapped.length : await this.prisma.restaurant.count({ where });
    const paginated = hasGeoFilter ? mapped.slice(skip, skip + limit) : mapped;

    return {
      data: paginated,
      total,
      page,
      limit,
      meta: {
        filters: {
          q: query.q ?? null,
          cuisine: query.cuisine ?? null,
          country: query.country ?? null,
          type: query.type ?? null,
          featured: query.featured === 'true',
          status: query.status ?? 'ALL',
          sort: query.sort ?? 'rating',
          lat: query.lat ?? null,
          lng: query.lng ?? null,
          radiusKm: hasGeoFilter ? radiusKm : null,
        },
      },
    };
  }

  async getAboutContent() {
    const content = await this.prisma.siteContent.upsert({
      where: { id: 1 },
      update: {},
      create: { id: 1 },
    });
    return {
      title: content.aboutTitle,
      subtitle: content.aboutSubtitle,
      storyTitle: content.aboutStoryTitle,
      storyBody: content.aboutStoryBody,
      ctaText: content.aboutCtaText,
      heroImageUrl: content.aboutHeroImageUrl,
    };
  }

  async getPricingContent() {
    const [content, plans] = await Promise.all([
      this.prisma.siteContent.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1 },
      }),
      this.prisma.sitePricingPlan.findMany({
        where: { deletedAt: null, isActive: true },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
    ]);

    return {
      title: content.pricingTitle,
      subtitle: content.pricingSubtitle,
      plans: plans.map((plan) => ({
        id: plan.id,
        name: plan.name,
        subtitle: plan.subtitle,
        priceSar: Number(plan.priceSar),
        billingCycle: plan.billingCycle,
        features: plan.features,
        ctaText: plan.ctaText,
        isFeatured: plan.isFeatured,
      })),
    };
  }

  async createSupportTicket(dto: CreateSupportTicketDto) {
    return this.prisma.supportTicket.create({
      data: {
        fullName: dto.fullName,
        email: dto.email.toLowerCase(),
        phone: dto.phone,
        subject: dto.subject,
        message: dto.message,
      },
    });
  }

  async createPartnerApplication(dto: CreatePartnerApplicationDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existingUser && !existingUser.deletedAt) {
      throw new ConflictException('Email already used');
    }

    if (dto.planId) {
      const plan = await this.prisma.sitePricingPlan.findFirst({
        where: { id: dto.planId, deletedAt: null, isActive: true },
      });
      if (!plan) {
        throw new NotFoundException('Pricing plan not found');
      }
    }

    const managerRole = await this.prisma.role.findUnique({
      where: { name: RoleName.RESTAURANT_MANAGER },
    });
    if (!managerRole) {
      throw new NotFoundException('Manager role not configured');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const created = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          fullName: dto.fullName,
          email: dto.email.toLowerCase(),
          phone: dto.phone,
          passwordHash,
          status: 'ACTIVE',
          roleId: managerRole.id,
        },
      });

      const restaurant = await tx.restaurant.create({
        data: {
          name: dto.businessName,
          cuisine: dto.businessType === 'CAFE' ? 'Cafe' : 'Restaurant',
          country: 'Saudi Arabia',
          phone: dto.phone,
          address: dto.address,
          businessType: dto.businessType,
          status: 'ACTIVE',
          createdById: user.id,
        },
      });

      await tx.restaurantManagerAssignment.create({
        data: {
          restaurantId: restaurant.id,
          managerId: user.id,
        },
      });

      const application = await tx.partnerApplication.create({
        data: {
          fullName: dto.fullName,
          email: dto.email.toLowerCase(),
          phone: dto.phone,
          passwordHash,
          businessName: dto.businessName,
          businessType: dto.businessType,
          city: dto.city,
          address: dto.address,
          planId: dto.planId,
          notes: dto.notes,
          userId: user.id,
          restaurantId: restaurant.id,
          status: PartnerApplicationStatus.PENDING,
        },
      });

      return { application, user, restaurant };
    });

    return {
      success: true,
      message:
        'تم استلام طلب الانضمام وإنشاء حساب الشريك. يمكنك تسجيل الدخول الآن ومتابعة حالة الاشتراك.',
      applicationId: created.application.id,
      dashboardLoginEmail: created.user.email,
      restaurantId: created.restaurant.id,
    };
  }

  async listRestaurantReviews(restaurantId: number) {
    const restaurant = await this.prisma.restaurant.findFirst({
      where: { id: restaurantId, deletedAt: null },
      select: { id: true },
    });
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    const [items, stats] = await Promise.all([
      this.prisma.restaurantReview.findMany({
        where: { restaurantId, deletedAt: null },
        include: {
          publicUser: {
            select: {
              id: true,
              fullName: true,
              avatarUrl: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.restaurantReview.aggregate({
        where: { restaurantId, deletedAt: null },
        _avg: { rating: true },
        _count: { id: true },
      }),
    ]);

    return {
      averageRating:
        stats._count.id > 0 ? Number((stats._avg.rating ?? 0).toFixed(2)) : 0,
      totalReviews: stats._count.id,
      items: items.map((review) => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
        updatedAt: review.updatedAt,
        author: {
          id: review.publicUser.id,
          fullName: review.publicUser.fullName,
          avatarUrl: review.publicUser.avatarUrl,
        },
      })),
    };
  }

  async createOrUpdateRestaurantReview(
    restaurantId: number,
    publicUserId: number,
    dto: CreateRestaurantReviewDto,
  ) {
    const [restaurant, user] = await Promise.all([
      this.prisma.restaurant.findFirst({
        where: { id: restaurantId, deletedAt: null },
        select: { id: true },
      }),
      this.prisma.publicUser.findFirst({
        where: { id: publicUserId, deletedAt: null, status: 'ACTIVE' },
        select: { id: true, fullName: true, avatarUrl: true },
      }),
    ]);

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const review = await tx.restaurantReview.upsert({
        where: {
          restaurantId_publicUserId: {
            restaurantId,
            publicUserId,
          },
        },
        create: {
          restaurantId,
          publicUserId,
          rating: dto.rating,
          comment: dto.comment?.trim() || null,
        },
        update: {
          rating: dto.rating,
          comment: dto.comment?.trim() || null,
          deletedAt: null,
        },
      });

      const summary = await this.recalculateRestaurantRating(restaurantId, tx);
      return { review, summary };
    });

    return {
      id: result.review.id,
      rating: result.review.rating,
      comment: result.review.comment,
      createdAt: result.review.createdAt,
      updatedAt: result.review.updatedAt,
      author: {
        id: user.id,
        fullName: user.fullName,
        avatarUrl: user.avatarUrl,
      },
      averageRating: result.summary.averageRating,
      totalReviews: result.summary.totalReviews,
    };
  }

  async getRestaurantDetails(id: number) {
    const restaurant = await this.prisma.restaurant.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        media: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
        },
        menuItems: {
          where: {
            deletedAt: null,
            status: MenuItemStatus.AVAILABLE,
            isOutOfStock: false,
          },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
          include: {
            variants: {
              where: { deletedAt: null },
              orderBy: { sortOrder: 'asc' },
            },
            extraGroups: {
              where: { deletedAt: null },
              orderBy: { sortOrder: 'asc' },
              include: {
                options: {
                  where: { deletedAt: null, isActive: true },
                  orderBy: { sortOrder: 'asc' },
                },
              },
            },
            availabilities: {
              where: { deletedAt: null },
              orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
            },
            media: {
              where: { deletedAt: null },
              orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
            },
          },
        },
      },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    const [reviewStats, reviews] = await Promise.all([
      this.prisma.restaurantReview.aggregate({
        where: { restaurantId: restaurant.id, deletedAt: null },
        _avg: { rating: true },
        _count: { id: true },
      }),
      this.prisma.restaurantReview.findMany({
        where: { restaurantId: restaurant.id, deletedAt: null },
        include: {
          publicUser: {
            select: {
              id: true,
              fullName: true,
              avatarUrl: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const averageRating =
      reviewStats._count.id > 0
        ? Number((reviewStats._avg.rating ?? 0).toFixed(2))
        : restaurant.rating;

    return {
      id: restaurant.id,
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      country: restaurant.country,
      phone: restaurant.phone,
      website: restaurant.website,
      address: restaurant.address,
      description: restaurant.description,
      rating: averageRating,
      averageRating,
      totalReviews: reviewStats._count.id,
      status: restaurant.status,
      isFeatured: restaurant.isFeatured,
      businessType: restaurant.businessType,
      priceTier: restaurant.priceTier,
      openingHours: restaurant.openingHours,
      openingTime: (restaurant as any).openingTime ?? null,
      closingTime: (restaurant as any).closingTime ?? null,
      primaryOfferText: restaurant.primaryOfferText,
      latitude: restaurant.latitude,
      longitude: restaurant.longitude,
      images: restaurant.media.map((media) => ({
        id: media.id,
        fileName: media.fileName,
        url: `/uploads/${basename(media.filePath)}`,
      })),
      menu: restaurant.menuItems.map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        description: item.description,
        price: Number(item.price),
        rating: (item as any).rating ?? 0,
        imageUrl: item.media[0] ? `/uploads/${basename(item.media[0].filePath)}` : null,
        variants: item.variants.map((variant) => ({
          id: variant.id,
          name: variant.name,
          priceDelta: Number(variant.priceDelta),
          isDefault: variant.isDefault,
        })),
        extraGroups: item.extraGroups.map((group) => ({
          id: group.id,
          name: group.name,
          required: group.required,
          minSelect: group.minSelect,
          maxSelect: group.maxSelect,
          options: group.options.map((option) => ({
            id: option.id,
            name: option.name,
            priceDelta: Number(option.priceDelta),
          })),
        })),
        availabilities: item.availabilities.map((slot) => ({
          id: slot.id,
          dayOfWeek: slot.dayOfWeek,
          startTime: slot.startTime,
          endTime: slot.endTime,
        })),
      })),
      reviews: reviews.map((review) => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
        updatedAt: review.updatedAt,
        author: {
          id: review.publicUser.id,
          fullName: review.publicUser.fullName,
          avatarUrl: review.publicUser.avatarUrl,
        },
      })),
    };
  }
}
