import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://your-replit-app.replit.dev';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

export async function fetchListings() {
  const response = await apiClient.get('/api/listings');
  return response.data;
}

export async function fetchListing(id: number) {
  const response = await apiClient.get(`/api/listings/${id}`);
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
  const response = await apiClient.post('/api/stripe/create-checkout-session', { priceId });
  return response.data;
}

export async function fetchUser() {
  const response = await apiClient.get('/api/auth/user');
  return response.data;
}
