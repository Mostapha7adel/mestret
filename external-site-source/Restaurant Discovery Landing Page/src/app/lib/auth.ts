export type AppUserProfile = {
  name: string;
  avatar: string;
  coverImage?: string;
  email: string;
  phone: string;
  location: string;
  joinDate: string;
  bio: string;
};

export type AppUserSettings = {
  language: "ar" | "en";
  profileVisibility: "public" | "private";
  offersNotifications: boolean;
  nearbySuggestions: boolean;
  recommendationRadiusKm: number;
};

export type RestaurantMenuItem = {
  id: number;
  name: string;
  category: string;
  price: number;
  description: string;
  image: string;
  available: boolean;
};

export type RestaurantAccountProfile = {
  id: number;
  name: string;
  logo: string;
  coverImage: string;
  email: string;
  phone: string;
  address: string;
  description: string;
  openingHours: string;
  rating: number;
  totalReviews: number;
};

export type RestaurantAccountSettings = {
  profileVisibility: "visible" | "hidden";
  instantOrderAlerts: boolean;
  bookingRequests: boolean;
  autoAcceptMenuEdits: boolean;
  serviceRadiusKm: number;
};

export const AUTH_STORAGE_KEY = "mstret-auth-user";
export const AUTH_EVENT_NAME = "mstret-auth-changed";
export const USER_SETTINGS_STORAGE_KEY = "mstret-user-settings";
export const RESTAURANT_PROFILE_STORAGE_KEY = "mstret-restaurant-profile";
export const RESTAURANT_SETTINGS_STORAGE_KEY = "mstret-restaurant-settings";
export const RESTAURANT_MENU_STORAGE_KEY = "mstret-restaurant-menu";
export const RESTAURANT_SESSION_STORAGE_KEY = "mstret-restaurant-session";

export function getDefaultUserSettings(): AppUserSettings {
  return {
    language: "ar",
    profileVisibility: "public",
    offersNotifications: true,
    nearbySuggestions: true,
    recommendationRadiusKm: 8,
  };
}

export function getDefaultRestaurantProfile(): RestaurantAccountProfile {
  return {
    id: 1,
    name: "مطعم الأصالة الشامية",
    logo: "",
    coverImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
    email: "restaurant@mstret.com",
    phone: "+963 11 555 2211",
    address: "أبو رمانة، دمشق",
    description: "مطعم متخصص في الأطباق الشامية والمشاوي مع جلسات عائلية وخدمة توصيل محلية.",
    openingHours: "10:00 ص - 12:00 م",
    rating: 4.8,
    totalReviews: 128,
  };
}

export function getDefaultRestaurantSettings(): RestaurantAccountSettings {
  return {
    profileVisibility: "visible",
    instantOrderAlerts: true,
    bookingRequests: true,
    autoAcceptMenuEdits: false,
    serviceRadiusKm: 9,
  };
}

export function getDefaultRestaurantMenu(): RestaurantMenuItem[] {
  return [
    {
      id: 1,
      name: "كباب مشوي",
      category: "وجبات رئيسية",
      price: 120,
      description: "كباب مشوي على الفحم مع التوابل الشرقية الأصيلة",
      image: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400",
      available: true,
    },
    {
      id: 2,
      name: "كفتة داوود باشا",
      category: "وجبات رئيسية",
      price: 95,
      description: "كفتة بالصلصة الحمراء مع الصنوبر والبهارات",
      image: "https://images.unsplash.com/photo-1529042410759-befb1204b468?w=400",
      available: true,
    },
    {
      id: 3,
      name: "محشي ورق عنب",
      category: "مقبلات",
      price: 75,
      description: "ورق عنب محشي بالخلطة السرية مع دبس الرمان",
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400",
      available: true,
    },
  ];
}

export function getStoredUser() {
  if (typeof window === "undefined") return null;

  const rawValue = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!rawValue) return null;

  try {
    return JSON.parse(rawValue) as AppUserProfile;
  } catch {
    return null;
  }
}

export function saveStoredUser(user: AppUserProfile) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(AUTH_EVENT_NAME));
}

export function clearStoredUser() {
  if (typeof window === "undefined") return;

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
  window.localStorage.removeItem(USER_SETTINGS_STORAGE_KEY);
  window.dispatchEvent(new Event(AUTH_EVENT_NAME));
}

export function getStoredUserSettings() {
  if (typeof window === "undefined") return getDefaultUserSettings();

  const rawValue = window.localStorage.getItem(USER_SETTINGS_STORAGE_KEY);
  if (!rawValue) return getDefaultUserSettings();

  try {
    return {
      ...getDefaultUserSettings(),
      ...(JSON.parse(rawValue) as Partial<AppUserSettings>),
    };
  } catch {
    return getDefaultUserSettings();
  }
}

export function saveStoredUserSettings(settings: AppUserSettings) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(USER_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  window.dispatchEvent(new Event(AUTH_EVENT_NAME));
}

export function getStoredRestaurantProfile() {
  if (typeof window === "undefined") return getDefaultRestaurantProfile();

  const rawValue = window.localStorage.getItem(RESTAURANT_PROFILE_STORAGE_KEY);
  if (!rawValue) return getDefaultRestaurantProfile();

  try {
    return {
      ...getDefaultRestaurantProfile(),
      ...(JSON.parse(rawValue) as Partial<RestaurantAccountProfile>),
    };
  } catch {
    return getDefaultRestaurantProfile();
  }
}

export function saveStoredRestaurantProfile(profile: RestaurantAccountProfile) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(RESTAURANT_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event(AUTH_EVENT_NAME));
}

export function hasStoredRestaurantSession() {
  if (typeof window === "undefined") return false;

  return Boolean(window.localStorage.getItem(RESTAURANT_SESSION_STORAGE_KEY));
}

export function saveStoredRestaurantSession(email: string) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(
    RESTAURANT_SESSION_STORAGE_KEY,
    JSON.stringify({
      email,
      loggedInAt: new Date().toISOString(),
    }),
  );
  window.dispatchEvent(new Event(AUTH_EVENT_NAME));
}

export function getStoredRestaurantSettings() {
  if (typeof window === "undefined") return getDefaultRestaurantSettings();

  const rawValue = window.localStorage.getItem(RESTAURANT_SETTINGS_STORAGE_KEY);
  if (!rawValue) return getDefaultRestaurantSettings();

  try {
    return {
      ...getDefaultRestaurantSettings(),
      ...(JSON.parse(rawValue) as Partial<RestaurantAccountSettings>),
    };
  } catch {
    return getDefaultRestaurantSettings();
  }
}

export function saveStoredRestaurantSettings(settings: RestaurantAccountSettings) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(RESTAURANT_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  window.dispatchEvent(new Event(AUTH_EVENT_NAME));
}

export function getStoredRestaurantMenu() {
  if (typeof window === "undefined") return getDefaultRestaurantMenu();

  const rawValue = window.localStorage.getItem(RESTAURANT_MENU_STORAGE_KEY);
  if (!rawValue) return getDefaultRestaurantMenu();

  try {
    return JSON.parse(rawValue) as RestaurantMenuItem[];
  } catch {
    return getDefaultRestaurantMenu();
  }
}

export function saveStoredRestaurantMenu(menu: RestaurantMenuItem[]) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(RESTAURANT_MENU_STORAGE_KEY, JSON.stringify(menu));
  window.dispatchEvent(new Event(AUTH_EVENT_NAME));
}

export function clearStoredRestaurantAccount() {
  if (typeof window === "undefined") return;

  window.localStorage.removeItem(RESTAURANT_SESSION_STORAGE_KEY);
  window.localStorage.removeItem(RESTAURANT_PROFILE_STORAGE_KEY);
  window.localStorage.removeItem(RESTAURANT_SETTINGS_STORAGE_KEY);
  window.localStorage.removeItem(RESTAURANT_MENU_STORAGE_KEY);
  window.dispatchEvent(new Event(AUTH_EVENT_NAME));
}

export function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }

      reject(new Error("Failed to read file as data URL"));
    };

    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}
