import axios from "axios";
import type { Restaurant } from "../data/restaurants";
import {
  clearPublicSession,
  getPublicAccessToken,
  getPublicRefreshToken,
  setPublicSession,
} from "./public-session";

const PUBLIC_API_BASE_URL =
  import.meta.env.VITE_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api/v1/public";
const API_ORIGIN = new URL(PUBLIC_API_BASE_URL).origin;

const client = axios.create({
  baseURL: PUBLIC_API_BASE_URL,
  timeout: 20000,
});

const authClient = axios.create({
  baseURL: `${PUBLIC_API_BASE_URL}/auth`,
  timeout: 20000,
});

type PublicAuthUser = {
  id: number;
  fullName: string;
  email: string;
  phone?: string | null;
  avatarUrl?: string | null;
  coverImageUrl?: string | null;
  location?: string | null;
  bio?: string | null;
  status: "ACTIVE" | "BLOCKED";
  createdAt?: string;
};

let refreshPromise: Promise<string | null> | null = null;

function decodeJwtPayload(token: string): { exp?: number } | null {
  try {
    const segments = token.split(".");
    if (segments.length < 2) return null;
    const base64 = segments[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const json = atob(padded);
    return JSON.parse(json) as { exp?: number };
  } catch {
    return null;
  }
}

function isTokenExpired(token: string, clockSkewSeconds = 20) {
  const payload = decodeJwtPayload(token);
  if (!payload?.exp) return false;
  const nowSeconds = Math.floor(Date.now() / 1000);
  return payload.exp <= nowSeconds + clockSkewSeconds;
}

type PublicRestaurantListItem = {
  id: number;
  name: string;
  cuisine: string;
  address: string | null;
  rating: number;
  latitude: number | null;
  longitude: number | null;
  phone: string;
  coverImageUrl: string | null;
  distanceKm: number | null;
  businessType?: "RESTAURANT" | "CAFE" | "DESSERT" | "FASTFOOD" | null;
  priceTier?: string | null;
  openingHours?: string | null;
  openingTime?: string | null;
  closingTime?: string | null;
  averageRating?: number;
  primaryOfferText?: string | null;
};

type PublicRestaurantListResponse = {
  data: PublicRestaurantListItem[];
};

type PublicRestaurantDetails = {
  id: number;
  name: string;
  cuisine: string;
  phone: string;
  address: string | null;
  description: string | null;
  rating: number;
  latitude: number | null;
  longitude: number | null;
  images: Array<{ id: number; fileName: string; url: string }>;
  menu: Array<{
    id: number;
    name: string;
    category: string;
    description: string | null;
    price: number;
    rating?: number;
    imageUrl: string | null;
  }>;
  businessType?: "RESTAURANT" | "CAFE" | "DESSERT" | "FASTFOOD" | null;
  priceTier?: string | null;
  openingHours?: string | null;
  openingTime?: string | null;
  closingTime?: string | null;
  primaryOfferText?: string | null;
  averageRating?: number;
  totalReviews?: number;
  reviews?: Array<{
    id: number;
    rating: number;
    comment?: string | null;
    createdAt: string;
    updatedAt: string;
    author: {
      id: number;
      fullName: string;
      avatarUrl?: string | null;
    };
  }>;
};

function toAbsoluteImage(path?: string | null) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${API_ORIGIN}${path}`;
}

function mapType(value?: PublicRestaurantListItem["businessType"]): Restaurant["type"] {
  switch (value) {
    case "CAFE":
      return "cafe";
    case "DESSERT":
      return "dessert";
    case "FASTFOOD":
      return "fastfood";
    case "RESTAURANT":
    default:
      return "restaurant";
  }
}

function distanceLabel(distanceKm: number | null): string {
  if (typeof distanceKm !== "number") return "غير متوفر";
  if (distanceKm < 1) return `${Math.round(distanceKm * 1000)} م`;
  return `${distanceKm.toFixed(1)} كم`;
}

function resolveOpenHours(
  hours?: string | null,
  openingTime?: string | null,
  closingTime?: string | null,
) {
  if (hours && hours.trim().length > 0) return hours;
  if (openingTime && closingTime) return `${openingTime} - ${closingTime}`;
  if (openingTime) return openingTime;
  return "غير محدد";
}

async function refreshPublicAccessToken() {
  const refreshToken = getPublicRefreshToken();
  if (!refreshToken) return null;

  const session = await publicAuthApi.refresh(refreshToken);
  setPublicSession(session);
  return session.accessToken;
}

async function resolveAccessToken(explicitToken?: string) {
  const token = explicitToken ?? getPublicAccessToken();
  if (!token) return null;

  if (!isTokenExpired(token)) {
    return token;
  }

  if (!refreshPromise) {
    refreshPromise = refreshPublicAccessToken()
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }

  const newToken = await refreshPromise;
  if (!newToken) {
    clearPublicSession();
    return null;
  }

  return newToken;
}

async function withAuthRetry<T>(
  request: (accessToken: string) => Promise<T>,
  explicitToken?: string,
): Promise<T> {
  const token = await resolveAccessToken(explicitToken);
  if (!token) throw new Error("UNAUTHORIZED");

  try {
    return await request(token);
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) {
      throw error;
    }

    if (!refreshPromise) {
      refreshPromise = refreshPublicAccessToken()
        .catch(() => null)
        .finally(() => {
          refreshPromise = null;
        });
    }

    const newToken = await refreshPromise;
    if (!newToken) {
      clearPublicSession();
      throw error;
    }

    return request(newToken);
  }
}

export function mapListRestaurant(item: PublicRestaurantListItem): Restaurant {
  const image = toAbsoluteImage(item.coverImageUrl);
  return {
    id: item.id,
    name: item.name,
    type: mapType(item.businessType),
    image: image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
    rating: item.averageRating ?? item.rating ?? 0,
    distance: distanceLabel(item.distanceKm),
    offer: item.primaryOfferText || "لا توجد عروض حالياً",
    lat: item.latitude ?? 24.7136,
    lng: item.longitude ?? 46.6753,
    description: item.cuisine || "مطعم وكافيه",
    cuisines: item.cuisine ? [item.cuisine] : ["عام"],
    priceRange: item.priceTier || "$$",
    phone: item.phone || "",
    address: item.address || "بدون عنوان",
    openHours: resolveOpenHours(item.openingHours, item.openingTime, item.closingTime),
    openingTime: item.openingTime ?? null,
    closingTime: item.closingTime ?? null,
  };
}

export function mapDetailsRestaurant(item: PublicRestaurantDetails): Restaurant {
  const mainImage = toAbsoluteImage(item.images[0]?.url);
  const normalizedReviews =
    item.reviews?.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment ?? "",
      createdAt: review.createdAt,
      updatedAt: review.updatedAt,
      author: {
        id: review.author.id,
        fullName: review.author.fullName,
        avatarUrl: review.author.avatarUrl ?? null,
      },
    })) ?? [];
  return {
    id: item.id,
    name: item.name,
    type: mapType(item.businessType),
    image: mainImage || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
    rating: item.averageRating ?? item.rating ?? 0,
    distance: "غير متوفر",
    offer: item.primaryOfferText || "لا توجد عروض حالياً",
    lat: item.latitude ?? 24.7136,
    lng: item.longitude ?? 46.6753,
    description: item.description || item.cuisine || "مطعم وكافيه",
    cuisines: item.cuisine ? [item.cuisine] : ["عام"],
    priceRange: item.priceTier || "$$",
    phone: item.phone || "",
    address: item.address || "بدون عنوان",
    openHours: resolveOpenHours(item.openingHours, item.openingTime, item.closingTime),
    openingTime: item.openingTime ?? null,
    closingTime: item.closingTime ?? null,
    totalReviews: item.totalReviews ?? normalizedReviews.length,
    reviews: normalizedReviews,
    menu: item.menu.map((m) => ({
      name: m.name,
      price: `${m.price} SAR`,
      rating: m.rating ?? 0,
      description: m.description ?? "",
      category: m.category ?? "عام",
      image:
        toAbsoluteImage(m.imageUrl) ||
        "https://images.unsplash.com/photo-1547592180-85f173990554?w=400",
    })),
  };
}

export const publicApi = {
  async listRestaurants(params?: {
    q?: string;
    cuisine?: string;
    country?: string;
    featured?: boolean;
    sort?: "rating" | "newest" | "nearest";
    lat?: number;
    lng?: number;
    radiusKm?: number;
    limit?: number;
  }) {
    const query: Record<string, string | number> = {
      page: 1,
      limit: params?.limit ?? 200,
      sort: params?.sort ?? "rating",
    };
    if (params?.q) query.q = params.q;
    if (params?.cuisine) query.cuisine = params.cuisine;
    if (params?.country) query.country = params.country;
    if (typeof params?.featured === "boolean") query.featured = String(params.featured);
    if (typeof params?.lat === "number") query.lat = params.lat;
    if (typeof params?.lng === "number") query.lng = params.lng;
    if (typeof params?.radiusKm === "number") query.radiusKm = params.radiusKm;

    const { data } = await client.get<PublicRestaurantListResponse>("/restaurants", {
      params: query,
    });
    return data.data.map(mapListRestaurant);
  },
  async getRestaurant(id: number) {
    const { data } = await client.get<PublicRestaurantDetails>(`/restaurants/${id}`);
    return mapDetailsRestaurant(data);
  },
  async createRestaurantReview(
    restaurantId: number,
    payload: { rating: number; comment?: string },
    accessToken?: string,
  ) {
    return withAuthRetry(
      async (token) => {
        const { data } = await client.post<{
          id: number;
          rating: number;
          comment?: string | null;
          createdAt: string;
          updatedAt: string;
          author: {
            id: number;
            fullName: string;
            avatarUrl?: string | null;
          };
          averageRating: number;
          totalReviews: number;
        }>(`/restaurants/${restaurantId}/reviews`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        return data;
      },
      accessToken,
    );
  },
  async getHomeContent() {
    const { data } = await client.get<{
      hero: {
        title: string;
        highlight: string;
        description: string;
        imageUrl: string;
        cardImageUrl: string;
        primaryCtaText: string;
        secondaryCtaText: string;
      };
      features: {
        title: string;
        highlight: string;
        subtitle: string;
        items: Array<{
          id: number;
          title: string;
          subtitle: string;
          description: string;
          imageUrl: string;
          iconKey: "Map" | "Search" | "Tag";
          isReverse: boolean;
          sortOrder: number;
        }>;
      };
      partners: {
        title: string;
        subtitle: string;
        items: Array<{
          id: number;
          name: string;
          imageUrl: string;
          offerText: string;
          restaurantId: number | null;
        }>;
      };
      howItWorks: {
        title: string;
        subtitle: string;
        ctaText: string;
        steps: Array<{
          id: number;
          title: string;
          description: string;
          iconKey: "Search" | "MapPin" | "Gift" | "Smile";
        }>;
      };
      about: {
        title: string;
        subtitle: string;
        storyTitle: string;
        storyBody: string;
        ctaText: string;
        heroImageUrl: string;
      };
      footer: {
        brandName: string;
        description: string;
        address: string;
        email: string;
        phone: string;
        quickLinks: Array<{
          label: string;
          href: string;
          openInNewTab?: boolean;
        }>;
        socialLinks: Array<{
          name: string;
          href: string;
          iconKey?: string;
          imageUrl?: string;
          openInNewTab?: boolean;
        }>;
        social: {
          facebook: string;
          instagram: string;
          twitter: string;
          tiktok: string;
        };
      };
      support: {
        title: string;
        subtitle: string;
      };
      pricing: {
        title: string;
        subtitle: string;
        plans: Array<{
          id: number;
          name: string;
          subtitle?: string | null;
          priceSar: number;
          billingCycle: string;
          features: string[];
          ctaText: string;
          isFeatured: boolean;
        }>;
      };
      partnerJoin: {
        title: string;
        subtitle: string;
      };
    }>("/content/home");

    return {
      ...data,
      hero: {
        ...data.hero,
        imageUrl: toAbsoluteImage(data.hero.imageUrl),
        cardImageUrl: toAbsoluteImage(data.hero.cardImageUrl),
      },
      features: {
        ...data.features,
        items: data.features.items.map((item) => ({
          ...item,
          imageUrl: toAbsoluteImage(item.imageUrl),
        })),
      },
      partners: {
        ...data.partners,
        items: data.partners.items.map((item) => ({
          ...item,
          imageUrl: toAbsoluteImage(item.imageUrl),
        })),
      },
      about: {
        ...data.about,
        heroImageUrl: toAbsoluteImage(data.about.heroImageUrl),
      },
      footer: {
        ...data.footer,
        socialLinks: (data.footer.socialLinks ?? []).map((item) => ({
          ...item,
          imageUrl: item.imageUrl ? toAbsoluteImage(item.imageUrl) : item.imageUrl,
        })),
        quickLinks: data.footer.quickLinks ?? [],
      },
    };
  },
  async getAboutContent() {
    const { data } = await client.get<{
      title: string;
      subtitle: string;
      storyTitle: string;
      storyBody: string;
      ctaText: string;
      heroImageUrl: string;
    }>("/content/about");
    return {
      ...data,
      heroImageUrl: toAbsoluteImage(data.heroImageUrl),
    };
  },
  async getPricingContent() {
    const { data } = await client.get<{
      title: string;
      subtitle: string;
      plans: Array<{
        id: number;
        name: string;
        subtitle?: string | null;
        priceSar: number;
        billingCycle: string;
        features: string[];
        ctaText: string;
        isFeatured: boolean;
      }>;
    }>("/content/pricing");
    return data;
  },
  async createSupportTicket(payload: {
    fullName: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }) {
    const { data } = await client.post("/support-tickets", payload);
    return data;
  },
  async createPartnerApplication(payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    businessName: string;
    businessType: "RESTAURANT" | "CAFE" | "DESSERT" | "FASTFOOD";
    city?: string;
    address?: string;
    planId?: number;
    notes?: string;
  }) {
    const { data } = await client.post("/partner-applications", payload);
    return data as {
      success: boolean;
      message: string;
      applicationId: number;
      dashboardLoginEmail: string;
      restaurantId: number;
    };
  },
};

export type PublicAuthSession = {
  accessToken: string;
  refreshToken: string;
  user: PublicAuthUser;
};

export const publicAuthApi = {
  async register(payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) {
    const { data } = await authClient.post<PublicAuthSession>("/register", payload);
    return data;
  },
  async login(payload: { email: string; password: string }) {
    const { data } = await authClient.post<PublicAuthSession>("/login", payload);
    return data;
  },
  async refresh(refreshToken: string) {
    const { data } = await authClient.post<PublicAuthSession>("/refresh", { refreshToken });
    return data;
  },
  async logout(refreshToken: string) {
    await authClient.post("/logout", { refreshToken });
  },
  async me(accessToken?: string) {
    return withAuthRetry(
      async (token) => {
        const { data } = await authClient.get<{
          id: number;
          fullName: string;
          email: string;
          phone?: string | null;
          avatarUrl?: string | null;
          coverImageUrl?: string | null;
          location?: string | null;
          bio?: string | null;
          createdAt: string;
          stats: { reviews: number; favorites: number; visited: number };
          recentReviews: Array<{
            id: number;
            restaurant: string;
            rating: number;
            comment: string;
            date: string;
          }>;
          favoriteRestaurants: Array<{
            id: number;
            name: string;
            cuisine: string;
            image: string;
          }>;
        }>("/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        return data;
      },
      accessToken,
    );
  },
  async updateMe(
    accessToken: string | undefined,
    payload: {
      fullName?: string;
      email?: string;
      phone?: string;
      location?: string;
      bio?: string;
      avatarUrl?: string;
      coverImageUrl?: string;
    },
  ) {
    return withAuthRetry(
      async (token) => {
        const { data } = await authClient.patch("/me", payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        return data as {
          id: number;
          fullName: string;
          email: string;
          phone?: string | null;
          avatarUrl?: string | null;
          coverImageUrl?: string | null;
          location?: string | null;
          bio?: string | null;
          createdAt: string;
        };
      },
      accessToken,
    );
  },
};
