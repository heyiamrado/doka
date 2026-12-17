import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebounce } from 'use-debounce';

import { destinationKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

import { findDestination } from '../data/destinations';

const { destinations } = repositories;

const day = 24 * 60 * 60_000;

export function useDestinationSearch(query: string) {
  const [wanted] = useDebounce(query.trim(), 250);
  return useQuery({
    queryKey: destinationKeys.search(wanted),
    queryFn: () => destinations.search(wanted),
    enabled: wanted.length > 0,
    staleTime: day,
    placeholderData: keepPreviousData,
  });
}

export function useProvinces(code?: string) {
  return useQuery({
    queryKey: destinationKeys.provinces(code ?? ''),
    queryFn: () => destinations.provinces(code ?? ''),
    enabled: !!code,
    staleTime: day,
  });
}

export function useCities(provinceId?: string) {
  return useQuery({
    queryKey: destinationKeys.cities(provinceId ?? ''),
    queryFn: () => destinations.cities(provinceId ?? ''),
    enabled: !!provinceId,
    staleTime: day,
  });
}

export function useDestination(label?: string) {
  const wanted = label?.trim() ?? '';
  const known = wanted ? findDestination(wanted) : undefined;
  const found = useQuery({
    queryKey: destinationKeys.search(wanted),
    queryFn: () => destinations.search(wanted),
    enabled: !!wanted && !known,
    staleTime: day,
  });
  const list = found.data ?? [];
  return known ?? list.find((item) => item.label.toLowerCase() === wanted.toLowerCase()) ?? list[0];
}
