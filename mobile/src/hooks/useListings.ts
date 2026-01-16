import { useQuery } from '@tanstack/react-query';
import { fetchListings, fetchListing } from '../services/api';
import { ParkingListing } from '../types';

export function useListings() {
  return useQuery<ParkingListing[]>({
    queryKey: ['listings'],
    queryFn: fetchListings,
  });
}

export function useListing(id: number) {
  return useQuery<ParkingListing>({
    queryKey: ['listings', id],
    queryFn: () => fetchListing(id),
    enabled: !!id,
  });
}
