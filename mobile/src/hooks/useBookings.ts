import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchBookings, createBooking } from '../services/api';
import { Booking } from '../types';

export function useBookings() {
  return useQuery<Booking[]>({
    queryKey: ['bookings'],
    queryFn: fetchBookings,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}
