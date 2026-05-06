export type RoleName = 'SUPER_ADMIN' | 'ADMIN' | 'RESTAURANT_MANAGER';
export type BusinessType = 'RESTAURANT' | 'CAFE' | 'DESSERT' | 'FASTFOOD';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: RoleName;
  status: 'ACTIVE' | 'BLOCKED';
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  q?: string;
  cuisine?: string;
  country?: string;
  featured?: 'true' | 'false';
  sort?: 'newest' | 'rating';
  status?: string;
  restaurantId?: number;
  from?: string;
  to?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface Restaurant {
  id: number;
  name: string;
  cuisine: string;
  country?: string | null;
  phone: string;
  website?: string | null;
  address?: string | null;
  description?: string | null;
  businessType?: BusinessType | null;
  priceTier?: string | null;
  openingHours?: string | null;
  openingTime?: string | null;
  closingTime?: string | null;
  primaryOfferText?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  rating: number;
  status: 'ACTIVE' | 'INACTIVE';
  isFeatured: boolean;
  createdAt: string;
  coverImageUrl?: string | null;
}

export interface CreateRestaurantInput {
  name: string;
  cuisine: string;
  country?: string;
  phone: string;
  website?: string;
  address?: string;
  description?: string;
  businessType?: BusinessType;
  priceTier?: string;
  openingHours?: string;
  openingTime?: string;
  closingTime?: string;
  primaryOfferText?: string;
  latitude?: number;
  longitude?: number;
  rating?: number;
  isFeatured?: boolean;
}

export interface UpdateRestaurantInput {
  name?: string;
  cuisine?: string;
  country?: string;
  phone?: string;
  website?: string;
  address?: string;
  description?: string;
  businessType?: BusinessType;
  priceTier?: string;
  openingHours?: string;
  openingTime?: string;
  closingTime?: string;
  primaryOfferText?: string;
  latitude?: number;
  longitude?: number;
  rating?: number;
  isFeatured?: boolean;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface MenuItem {
  id: number;
  name: string;
  category: string;
  description?: string | null;
  price: number;
  rating?: number;
  status: 'AVAILABLE' | 'UNAVAILABLE';
  computedStatus?: 'AVAILABLE' | 'UNAVAILABLE';
  computedStatusReason?: string;
  sortOrder?: number;
  stockQty?: number | null;
  lowStockThreshold?: number | null;
  isOutOfStock?: boolean;
  restaurantId: number;
  restaurantName?: string;
  variants?: MenuItemVariant[];
  extraGroups?: MenuItemExtraGroup[];
  availabilities?: MenuItemAvailability[];
  media?: MenuItemMedia[];
  createdAt: string;
}

export type DayOfWeek =
  | 'SUNDAY'
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY';

export interface MenuItemVariant {
  id?: number;
  name: string;
  priceDelta: number;
  isDefault?: boolean;
  sortOrder?: number;
}

export interface MenuItemExtraOption {
  id?: number;
  name: string;
  priceDelta: number;
  isActive?: boolean;
  sortOrder?: number;
}

export interface MenuItemExtraGroup {
  id?: number;
  name: string;
  required?: boolean;
  minSelect?: number;
  maxSelect?: number;
  sortOrder?: number;
  options: MenuItemExtraOption[];
}

export interface MenuItemAvailability {
  id?: number;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
}

export interface MenuItemMedia {
  id: number;
  fileName: string;
  url: string;
  isPrimary: boolean;
}

export interface CreateMenuItemInput {
  restaurantId: number;
  name: string;
  category: string;
  description?: string;
  price: number;
  rating?: number;
  status: 'AVAILABLE' | 'UNAVAILABLE';
  sortOrder?: number;
  stockQty?: number;
  lowStockThreshold?: number;
  variants?: MenuItemVariant[];
  extraGroups?: MenuItemExtraGroup[];
  availabilities?: MenuItemAvailability[];
}

export interface MenuItemBulkInput {
  ids: number[];
  action:
    | 'SET_STATUS'
    | 'SET_CATEGORY'
    | 'INCREASE_PRICE_PERCENT'
    | 'DECREASE_PRICE_PERCENT';
  status?: 'AVAILABLE' | 'UNAVAILABLE';
  category?: string;
  percent?: number;
}

export interface MenuItemsAnalytics {
  totals: {
    items: number;
    avgPrice: number;
    outOfStock: number;
    lowStock: number;
    scheduled: number;
  };
  byCategory: Array<{ name: string; count: number }>;
  topExpensive: Array<{ id: number; name: string; category: string; price: number }>;
}

export interface ManagedUser {
  id: number;
  fullName: string;
  email: string;
  phone?: string | null;
  role: RoleName;
  status: 'ACTIVE' | 'BLOCKED';
  createdAt: string;
}

export interface CustomerUser {
  id: number;
  fullName: string;
  email: string;
  phone?: string | null;
  status: 'ACTIVE' | 'BLOCKED';
  createdAt: string;
}

export interface CreateManagedUserInput {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  role: RoleName;
  status?: 'ACTIVE' | 'BLOCKED';
}

export type CampaignStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'ACTIVE'
  | 'PAUSED'
  | 'EXPIRED';

export interface Offer {
  id: number;
  title: string;
  code: string;
  type: string;
  value: string;
  target: string;
  usageCount: number;
  status: CampaignStatus;
  startAt?: string | null;
  endAt?: string | null;
  restaurantId?: number | null;
  createdAt: string;
}

export interface CreateOfferInput {
  title: string;
  code: string;
  type: string;
  value: string;
  target: string;
  restaurantId?: number;
  startAt?: string;
  endAt?: string;
}

export interface AdCampaign {
  id: number;
  title: string;
  type: string;
  placement: string;
  sponsor: string;
  impressions: number;
  clicks: number;
  status: CampaignStatus;
  startAt?: string | null;
  endAt?: string | null;
  restaurantId?: number | null;
  createdAt: string;
}

export interface CreateAdInput {
  title: string;
  type: string;
  placement: string;
  sponsor: string;
  restaurantId?: number;
  startAt?: string;
  endAt?: string;
}

export interface DashboardOverview {
  totals: {
    restaurants: number;
    activeUsers: number;
    avgRating: number;
    interactionRate: number;
  };
  weekly: Array<{ name: string; visits: number; users: number }>;
  topRestaurants: Array<{ name: string; rating: number; reviews: number }>;
  operations: {
    inactiveRestaurants: number;
    restaurantsWithoutLocation: number;
    restaurantsWithoutCover: number;
    pendingApprovals: number;
    lowStockItems: number;
    activeCampaigns: number;
  };
}

export interface NotificationItem {
  id: string;
  type: 'APPROVAL' | 'RESTAURANT' | 'USER' | 'CAMPAIGN' | 'SUBSCRIPTION';
  title: string;
  description: string;
  createdAt: string;
}

export interface NotificationSummary {
  unreadCount: number;
  items: NotificationItem[];
}

export interface SiteHomeContentRecord {
  id: number;
  heroTitle: string;
  heroHighlight: string;
  heroDescription: string;
  heroImageUrl: string;
  heroCardImageUrl: string;
  heroPrimaryCtaText: string;
  heroSecondaryCtaText: string;
  featuresTitle: string;
  featuresHighlight: string;
  featuresSubtitle: string;
  partnersTitle: string;
  partnersSubtitle: string;
  howItWorksTitle: string;
  howItWorksSubtitle: string;
  howItWorksCtaText: string;
  aboutTitle: string;
  aboutSubtitle: string;
  aboutStoryTitle: string;
  aboutStoryBody: string;
  aboutCtaText: string;
  aboutHeroImageUrl: string;
  footerBrandName: string;
  footerDescription: string;
  footerAddress: string;
  footerEmail: string;
  footerPhone: string;
  facebookUrl: string;
  instagramUrl: string;
  twitterUrl: string;
  tiktokUrl: string;
  footerQuickLinks: SiteQuickLink[];
  socialLinks: SiteSocialLink[];
  supportTitle: string;
  supportSubtitle: string;
  pricingTitle: string;
  pricingSubtitle: string;
  partnerJoinTitle: string;
  partnerJoinSubtitle: string;
}

export interface SiteQuickLink {
  label: string;
  href: string;
  openInNewTab?: boolean;
}

export interface SiteSocialLink {
  name: string;
  href: string;
  iconKey?: string;
  imageUrl?: string;
  openInNewTab?: boolean;
}

export interface SitePartner {
  id: number;
  name: string;
  imageUrl: string;
  offerText: string;
  restaurantId?: number | null;
  sortOrder: number;
  isActive: boolean;
}

export interface SiteHowItWorksStep {
  id: number;
  title: string;
  description: string;
  iconKey: 'Search' | 'MapPin' | 'Gift' | 'Smile';
  sortOrder: number;
  isActive: boolean;
}

export interface SiteFeature {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  iconKey: 'Map' | 'Search' | 'Tag';
  isReverse: boolean;
  sortOrder: number;
  isActive: boolean;
}

export interface SiteHomeContentBundle {
  content: SiteHomeContentRecord;
  partners: SitePartner[];
  howItWorksSteps: SiteHowItWorksStep[];
  features: SiteFeature[];
  pricingPlans: SitePricingPlan[];
}

export interface SitePricingPlan {
  id: number;
  name: string;
  subtitle?: string | null;
  priceSar: number;
  billingCycle: string;
  features: string[];
  ctaText: string;
  isFeatured: boolean;
  sortOrder: number;
  isActive: boolean;
}

export interface SupportTicket {
  id: number;
  fullName: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string | null;
}

export interface PartnerApplication {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  businessName: string;
  businessType: BusinessType;
  city?: string | null;
  address?: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  reviewedAt?: string | null;
  plan?: SitePricingPlan | null;
}
