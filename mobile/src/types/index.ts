export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profileImageUrl?: string;
}

export interface Profile {
  id: number;
  userId: string;
  phone?: string;
  subscriptionTier?: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  subscriptionStatus?: string;
}

export interface ParkingListing {
  id: number;
  ownerId: string;
  title: string;
  description?: string;
  address: string;
  emirate: string;
  latitude: string;
  longitude: string;
  pricePerHour: string;
  pricePerDay?: string;
  pricePerMonth?: string;
  availableFrom?: string;
  availableTo?: string;
  isActive: boolean;
  imageUrl?: string;
  amenities?: string[];
  vehicleTypes?: string[];
}

export interface Booking {
  id: number;
  listingId: number;
  renterId: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  totalPrice: string;
  status: string;
  createdAt: string;
  listing?: ParkingListing;
}

export interface StripeProduct {
  id: string;
  name: string;
  description?: string;
  metadata: {
    emirate?: string;
    type?: string;
  };
  prices: {
    id: string;
    unitAmount: number;
    currency: string;
    recurring?: {
      interval: string;
    };
  }[];
}
