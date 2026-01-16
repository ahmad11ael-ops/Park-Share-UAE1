import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://your-replit-app.replit.dev';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log('Unauthorized - token may be expired');
    }
    return Promise.reject(error);
  }
);

export async function fetchListings() {
  const response = await apiClient.get('/api/listings');
  return response.data;
}

export async function fetchListing(id: number) {
  const response = await apiClient.get(`/api/listings/${id}`);
  return response.data;
}

export async function createListing(data: {
  title: string;
  description?: string;
  address: string;
  emirate: string;
  latitude: string;
  longitude: string;
  pricePerHour: string;
  pricePerDay?: string;
  pricePerMonth?: string;
}) {
  const response = await apiClient.post('/api/listings', data);
  return response.data;
}

export async function createBooking(data: {
  listingId: number;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
}) {
  const response = await apiClient.post('/api/bookings', data);
  return response.data;
}

export async function fetchBookings() {
  const response = await apiClient.get('/api/bookings');
  return response.data;
}

export async function fetchBooking(id: number) {
  const response = await apiClient.get(`/api/bookings/${id}`);
  return response.data;
}

export async function fetchProfile() {
  const response = await apiClient.get('/api/profile');
  return response.data;
}

export async function updateProfile(data: { phone?: string }) {
  const response = await apiClient.patch('/api/profile', data);
  return response.data;
}

export async function fetchStripeProducts() {
  const response = await apiClient.get('/api/stripe/products');
  return response.data;
}

export async function createCheckoutSession(priceId: string) {
  const response = await apiClient.post('/api/stripe/create-checkout-session', { 
    priceId,
    isMobile: true,
  });
  return response.data;
}

export async function fetchUser() {
  const response = await apiClient.get('/api/auth/user');
  return response.data;
}
