import type { DestinationRepository } from './destination-repository';
import { destinations, searchDestinations } from './destinations';

export const localDestinations: DestinationRepository = {
  search: async (query) => searchDestinations(query),
  provinces: async (code) => destinations.filter((item) => item.code === code),
  cities: async () => [],
};
