import { usePosition } from '@/features/journey';
import { useCountryAt } from '@/lib/geocode';

import { findDestination } from '../data/destinations';
import { searchArea } from '../domain/search-area';
import { usePlaces, useStops } from './use-itinerary';
import { useTrip } from './use-trips';

export function useSearchArea(tripId: string) {
  const trip = useTrip(tripId).data;
  const stops = useStops(tripId).data ?? [];
  const places = usePlaces().data ?? [];
  const position = usePosition();
  const here = position && { lat: position.lat, lng: position.lng };
  const origin = trip?.origin;
  const hereCountry = useCountryAt(here);
  const originCountry = useCountryAt(origin);
  const target = trip && findDestination(trip.destination);
  const byId = new Map(places.map((place) => [place.id, place]));
  const spots = stops.flatMap((stop) => byId.get(stop.placeId) ?? []);
  const middle = spots.length
    ? {
        lat: spots.reduce((sum, spot) => sum + spot.lat, 0) / spots.length,
        lng: spots.reduce((sum, spot) => sum + spot.lng, 0) / spots.length,
      }
    : undefined;
  return searchArea({
    destination: target && { lat: target.lat, lng: target.lng, country: target.code },
    origin: origin && { lat: origin.lat, lng: origin.lng, country: originCountry || undefined },
    here: here && { ...here, country: hereCountry || undefined },
    middle,
  });
}
