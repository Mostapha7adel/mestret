import axios, { AxiosError, type AxiosInstance } from 'axios';
import type {
  AdCampaign,
  AuthSession,
  CreateAdInput,
  CreateManagedUserInput,
  CustomerUser,
  CreateMenuItemInput,
  CreateOfferInput,
  CreateRestaurantInput,
  DashboardOverview,
  ManagedUser,
  MenuItem,
  MenuItemBulkInput,
  MenuItemsAnalytics,
  NotificationSummary,
  Offer,
  PaginatedResponse,
  PaginationQuery,
  Restaurant,
  SiteHomeContentBundle,
  SiteHowItWorksStep,
  SiteFeature,
  SitePartner,
  SitePricingPlan,
  SupportTicket,
  PartnerApplication,
  UpdateRestaurantInput,
} from '@/app/types';
import {
  clearSessionStorage,
  getAccessToken,
  getRefreshToken,
  setSession,
} from '@/app/lib/token';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let pendingQueue: Array<(token: string | null) => void> = [];

function flushQueue(token: string | null): void {
  pendingQueue.forEach((resolve) => resolve(token));
  pendingQueue = [];
}

function forceLoginRedirect() {
  if (typeof window === 'undefined') return;
  if (window.location.pathname !== '/login') {
    window.location.replace('/login');
  }
}

async function refreshSession(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  const { data } = await axios.post<AuthSession>(
    `${API_BASE_URL}/auth/refresh`,
    { refreshToken },
  );
  setSession(data);
  return data.accessToken;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (typeof error.config & { _retry?: boolean })
      | undefined;
    if (!originalRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push((token) => {
          if (!token) {
            reject(error);
            return;
          }
          originalRequest.headers.Authorization = `Bearer ${token}`;
          resolve(apiClient(originalRequest));
        });
      });
    }

    isRefreshing = true;
    try {
      const newAccessToken = await refreshSession();
      flushQueue(newAccessToken);

      if (!newAccessToken) {
        clearSessionStorage();
        forceLoginRedirect();
        return Promise.reject(error);
      }

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      flushQueue(null);
      clearSessionStorage();
      forceLoginRedirect();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

function buildQuery(params: PaginationQuery): Record<string, string | number> {
  return Object.entries(params).reduce((acc, [key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      acc[key] = value;
    }
    return acc;
  }, {} as Record<string, string | number>);
}

export const authApi = {
  login: async (email: string, password: string) => {
    const { data } = await apiClient.post<AuthSession>('/auth/login', {
      email,
      password,
    });
    return data;
  },
  logout: async (refreshToken: string) => {
    await apiClient.post('/auth/logout', { refreshToken });
  },
};

export const dashboardApi = {
  overview: async () => {
    const { data } = await apiClient.get<DashboardOverview>('/dashboard/overview');
    return data;
  },
};

export const notificationsApi = {
  summary: async (limit = 8) => {
    const { data } = await apiClient.get<NotificationSummary>('/notifications/summary', {
      params: { limit },
    });
    return data;
  },
};

export const restaurantsApi = {
  list: async (params: PaginationQuery) => {
    const { data } = await apiClient.get<PaginatedResponse<Restaurant>>(
      '/restaurants',
      { params: buildQuery(params) },
    );
    return data;
  },
  create: async (payload: CreateRestaurantInput) => {
    const { data } = await apiClient.post<Restaurant>('/restaurants', payload);
    return data;
  },
  update: async (restaurantId: number, payload: UpdateRestaurantInput) => {
    const { data } = await apiClient.patch<Restaurant>(
      `/restaurants/${restaurantId}`,
      payload,
    );
    return data;
  },
  remove: async (restaurantId: number) => {
    await apiClient.delete(`/restaurants/${restaurantId}`);
  },
  uploadMedia: async (restaurantId: number, files: File[]) => {
    const form = new FormData();
    files.forEach((file) => form.append('files', file));
    const { data } = await apiClient.post(`/restaurants/${restaurantId}/media`, form);
    return data;
  },
};

export const menuItemsApi = {
  list: async (params: PaginationQuery) => {
    const { data } = await apiClient.get<PaginatedResponse<MenuItem>>('/menu-items', {
      params: buildQuery(params),
    });
    return data;
  },
  analytics: async (restaurantId?: number) => {
    const { data } = await apiClient.get<MenuItemsAnalytics>('/menu-items/analytics', {
      params: buildQuery({ restaurantId }),
    });
    return data;
  },
  create: async (payload: CreateMenuItemInput) => {
    const { data } = await apiClient.post<MenuItem>('/menu-items', payload);
    return data;
  },
  update: async (id: number, payload: Partial<CreateMenuItemInput>) => {
    const { data } = await apiClient.patch<MenuItem>(`/menu-items/${id}`, payload);
    return data;
  },
  remove: async (id: number) => {
    await apiClient.delete(`/menu-items/${id}`);
  },
  bulkUpdate: async (payload: MenuItemBulkInput) => {
    const { data } = await apiClient.post('/menu-items/bulk', payload);
    return data;
  },
  reorder: async (restaurantId: number, ids: number[]) => {
    const { data } = await apiClient.post('/menu-items/reorder', { restaurantId, ids });
    return data;
  },
  uploadMedia: async (menuItemId: number, files: File[]) => {
    const form = new FormData();
    files.forEach((file) => form.append('files', file));
    const { data } = await apiClient.post(`/menu-items/${menuItemId}/media`, form);
    return data;
  },
  exportExcel: async (restaurantId?: number) => {
    const response = await apiClient.get('/menu-items/export', {
      params: buildQuery({ restaurantId }),
      responseType: 'blob',
    });
    return response.data as Blob;
  },
  importExcel: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const { data } = await apiClient.post('/menu-items/import', form);
    return data;
  },
};

export const usersApi = {
  list: async (params: PaginationQuery) => {
    const { data } = await apiClient.get<PaginatedResponse<ManagedUser>>('/users', {
      params: buildQuery(params),
    });
    return data;
  },
  create: async (payload: CreateManagedUserInput) => {
    const { data } = await apiClient.post<ManagedUser>('/users', payload);
    return data;
  },
  updateStatus: async (userId: number, status: 'ACTIVE' | 'BLOCKED') => {
    const { data } = await apiClient.patch<ManagedUser>(`/users/${userId}/status`, {
      status,
    });
    return data;
  },
};

export const customersApi = {
  list: async (params: PaginationQuery) => {
    const { data } = await apiClient.get<PaginatedResponse<CustomerUser>>('/public-users', {
      params: buildQuery(params),
    });
    return data;
  },
  updateStatus: async (id: number, status: 'ACTIVE' | 'BLOCKED') => {
    const { data } = await apiClient.patch<CustomerUser>(`/public-users/${id}/status`, {
      status,
    });
    return data;
  },
};

export const offersApi = {
  list: async (params: PaginationQuery) => {
    const { data } = await apiClient.get<PaginatedResponse<Offer>>('/offers', {
      params: buildQuery(params),
    });
    return data;
  },
  create: async (payload: CreateOfferInput) => {
    const { data } = await apiClient.post<Offer>('/offers', payload);
    return data;
  },
  update: async (id: number, payload: Partial<CreateOfferInput>) => {
    const { data } = await apiClient.patch<Offer>(`/offers/${id}`, payload);
    return data;
  },
  remove: async (id: number) => {
    await apiClient.delete(`/offers/${id}`);
  },
  submit: async (offerId: number) => {
    await apiClient.post(`/campaign-approvals/OFFER/${offerId}/submit`);
  },
};

export const adsApi = {
  list: async (params: PaginationQuery) => {
    const { data } = await apiClient.get<PaginatedResponse<AdCampaign>>('/ads', {
      params: buildQuery(params),
    });
    return data;
  },
  create: async (payload: CreateAdInput) => {
    const { data } = await apiClient.post<AdCampaign>('/ads', payload);
    return data;
  },
  update: async (id: number, payload: Partial<CreateAdInput>) => {
    const { data } = await apiClient.patch<AdCampaign>(`/ads/${id}`, payload);
    return data;
  },
  remove: async (id: number) => {
    await apiClient.delete(`/ads/${id}`);
  },
  submit: async (adId: number) => {
    await apiClient.post(`/campaign-approvals/AD/${adId}/submit`);
  },
};

export const approvalsApi = {
  approve: async (type: 'OFFER' | 'AD', id: number, reason?: string) => {
    await apiClient.post(`/campaign-approvals/${type}/${id}/approve`, { reason });
  },
  reject: async (type: 'OFFER' | 'AD', id: number, reason: string) => {
    await apiClient.post(`/campaign-approvals/${type}/${id}/reject`, { reason });
  },
};

export const siteContentApi = {
  home: async () => {
    const { data } = await apiClient.get<SiteHomeContentBundle>('/site-content/home');
    return data;
  },
  updateHome: async (payload: Partial<SiteHomeContentBundle['content']>) => {
    const { data } = await apiClient.patch<SiteHomeContentBundle['content']>('/site-content/home', payload);
    return data;
  },
  createPartner: async (payload: {
    name: string;
    imageUrl: string;
    offerText: string;
    restaurantId?: number;
    sortOrder?: number;
    isActive?: boolean;
  }) => {
    const { data } = await apiClient.post<SitePartner>('/site-content/partners', payload);
    return data;
  },
  updatePartner: async (id: number, payload: Partial<SitePartner>) => {
    const { id: _ignoredId, ...safePayload } = payload;
    const { data } = await apiClient.patch<SitePartner>(
      `/site-content/partners/${id}`,
      safePayload,
    );
    return data;
  },
  deletePartner: async (id: number) => {
    await apiClient.delete(`/site-content/partners/${id}`);
  },
  createHowItWorksStep: async (payload: {
    title: string;
    description: string;
    iconKey: SiteHowItWorksStep['iconKey'];
    sortOrder?: number;
    isActive?: boolean;
  }) => {
    const { data } = await apiClient.post<SiteHowItWorksStep>('/site-content/how-it-works', payload);
    return data;
  },
  updateHowItWorksStep: async (
    id: number,
    payload: Partial<SiteHowItWorksStep>,
  ) => {
    const { id: _ignoredId, ...safePayload } = payload;
    const { data } = await apiClient.patch<SiteHowItWorksStep>(
      `/site-content/how-it-works/${id}`,
      safePayload,
    );
    return data;
  },
  deleteHowItWorksStep: async (id: number) => {
    await apiClient.delete(`/site-content/how-it-works/${id}`);
  },
  createFeature: async (payload: {
    title: string;
    subtitle: string;
    description: string;
    imageUrl: string;
    iconKey: SiteFeature['iconKey'];
    isReverse?: boolean;
    sortOrder?: number;
    isActive?: boolean;
  }) => {
    const { data } = await apiClient.post<SiteFeature>('/site-content/features', payload);
    return data;
  },
  updateFeature: async (id: number, payload: Partial<SiteFeature>) => {
    const { id: _ignoredId, ...safePayload } = payload;
    const { data } = await apiClient.patch<SiteFeature>(
      `/site-content/features/${id}`,
      safePayload,
    );
    return data;
  },
  deleteFeature: async (id: number) => {
    await apiClient.delete(`/site-content/features/${id}`);
  },
  uploadImage: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const { data } = await apiClient.post<{
      fileName: string;
      url: string;
      mimeType: string;
      size: number;
    }>('/site-content/upload-image', form);
    return data;
  },
  listPricingPlans: async () => {
    const { data } = await apiClient.get<SitePricingPlan[]>('/site-content/pricing-plans');
    return data;
  },
  createPricingPlan: async (payload: {
    name: string;
    subtitle?: string;
    priceSar: number;
    billingCycle?: string;
    features: string[];
    ctaText?: string;
    isFeatured?: boolean;
    sortOrder?: number;
    isActive?: boolean;
  }) => {
    const { data } = await apiClient.post<SitePricingPlan>(
      '/site-content/pricing-plans',
      payload,
    );
    return data;
  },
  updatePricingPlan: async (id: number, payload: Partial<SitePricingPlan>) => {
    const { id: _ignoredId, ...safePayload } = payload;
    const { data } = await apiClient.patch<SitePricingPlan>(
      `/site-content/pricing-plans/${id}`,
      safePayload,
    );
    return data;
  },
  deletePricingPlan: async (id: number) => {
    await apiClient.delete(`/site-content/pricing-plans/${id}`);
  },
  listSupportTickets: async () => {
    const { data } = await apiClient.get<SupportTicket[]>('/site-content/support-tickets');
    return data;
  },
  updateSupportTicket: async (
    id: number,
    payload: { status: SupportTicket['status']; notes?: string },
  ) => {
    const { data } = await apiClient.patch<SupportTicket>(
      `/site-content/support-tickets/${id}`,
      payload,
    );
    return data;
  },
  listPartnerApplications: async () => {
    const { data } = await apiClient.get<PartnerApplication[]>(
      '/site-content/partner-applications',
    );
    return data;
  },
  updatePartnerApplication: async (
    id: number,
    payload: { status: PartnerApplication['status']; notes?: string },
  ) => {
    const { data } = await apiClient.patch<PartnerApplication>(
      `/site-content/partner-applications/${id}`,
      payload,
    );
    return data;
  },
};

export default apiClient;
