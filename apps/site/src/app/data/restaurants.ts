export interface Restaurant {
  id: number;
  name: string;
  type: "restaurant" | "cafe" | "dessert" | "fastfood";
  image: string;
  rating: number;
  distance: string;
  offer: string;
  lat: number;
  lng: number;
  description: string;
  cuisines: string[];
  priceRange: string;
  phone: string;
  address: string;
  openHours: string;
  openingTime?: string | null;
  closingTime?: string | null;
  menu?: {
    name: string;
    price: string;
    image: string;
    description?: string;
    category?: string;
    rating?: number;
  }[];
  totalReviews?: number;
  reviews?: Array<{
    id: number;
    rating: number;
    comment: string;
    createdAt: string;
    updatedAt: string;
    author: {
      id: number;
      fullName: string;
      avatarUrl: string | null;
    };
  }>;
}

export const mockRestaurants: Restaurant[] = [];
