import * as Location from 'expo-location';
import { useQuery } from '@tanstack/react-query';

import { geoKeys } from '@/lib/query/keys';

type Point = { lat: number; lng: number };

export const toName = (address?: Partial<Location.LocationGeocodedAddress>) => {
  const parts = [address?.district ?? address?.subregion, address?.city ?? address?.region];
  return [...new Set(parts.filter((part): part is string => !!part))].join(', ');
};

export function useCountryAt(point?: Point) {
  const key = point ? `${point.lat.toFixed(1)},${point.lng.toFixed(1)}` : '';
  return useQuery({
    queryKey: geoKeys.country(key),
    queryFn: async () => {
      if (!point) return '';
      const [address] = await Location.reverseGeocodeAsync({ latitude: point.lat, longitude: point.lng });
      return address?.isoCountryCode?.toUpperCase() ?? '';
    },
    enabled: !!point,
    staleTime: Infinity,
    retry: false,
  }).data;
}

export function usePlaceName(point?: Point) {
  const key = point ? `${point.lat.toFixed(3)},${point.lng.toFixed(3)}` : '';
  return useQuery({
    queryKey: geoKeys.name(key),
    queryFn: async () => {
      if (!point) return '';
      const [address] = await Location.reverseGeocodeAsync({ latitude: point.lat, longitude: point.lng });
      return toName(address);
    },
    enabled: !!point,
    staleTime: Infinity,
    retry: false,
  }).data;
}
