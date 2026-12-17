import { getDistance } from 'geolib';

import { env } from '../../env.js';
import { AppError, notFound } from '../../errors.js';
import { categoryOf, type Provider } from './provider.js';

type Suggestions = {
  suggestions?: {
    placePrediction?: {
      placeId: string;
      structuredFormat?: { mainText?: { text: string }; secondaryText?: { text: string } };
    };
  }[];
};

type Nearby = {
  places?: {
    id: string;
    displayName?: { text: string };
    shortFormattedAddress?: string;
    location?: { latitude: number; longitude: number };
  }[];
};

type Details = {
  displayName?: { text: string };
  location?: { latitude: number; longitude: number };
  primaryType?: string;
  types?: string[];
  formattedAddress?: string;
  shortFormattedAddress?: string;
  addressComponents?: { longText: string; shortText?: string; types: string[] }[];
};

const base = 'https://places.googleapis.com/v1';

async function call<T>(path: string, fields: string, init: RequestInit = {}) {
  if (!env.GOOGLE_PLACES_KEY) throw new AppError(503, 'places_off', 'Place search is not set up');
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': env.GOOGLE_PLACES_KEY,
      'X-Goog-FieldMask': fields,
    },
  });
  if (response.status === 404 || response.status === 400) throw notFound('Place not found');
  if (!response.ok) throw new AppError(502, 'places_unavailable', 'Place search is unavailable right now');
  return (await response.json()) as T;
}

export const google: Provider = {
  async search(input, session, near) {
    const bias = near
      ? {
          locationBias: { circle: { center: { latitude: near.lat, longitude: near.lng }, radius: 50_000 } },
          ...(near.countries
            ? { includedRegionCodes: near.countries.map((code) => code.toLowerCase()) }
            : {}),
        }
      : {};
    const result = await call<Suggestions>(
      '/places:autocomplete',
      'suggestions.placePrediction.placeId,suggestions.placePrediction.structuredFormat',
      { method: 'POST', body: JSON.stringify({ input, sessionToken: session, languageCode: 'en', ...bias }) },
    );
    return (result.suggestions ?? []).flatMap(({ placePrediction }) =>
      placePrediction
        ? [
            {
              id: placePrediction.placeId,
              name: placePrediction.structuredFormat?.mainText?.text ?? '',
              address: placePrediction.structuredFormat?.secondaryText?.text ?? '',
            },
          ]
        : [],
    );
  },

  async nearby(spot, radius) {
    const result = await call<Nearby>(
      '/places:searchNearby',
      'places.id,places.displayName,places.shortFormattedAddress,places.location',
      {
        method: 'POST',
        body: JSON.stringify({
          locationRestriction: { circle: { center: { latitude: spot.lat, longitude: spot.lng }, radius } },
          maxResultCount: 10,
          rankPreference: 'DISTANCE',
          languageCode: 'en',
        }),
      },
    );
    return (result.places ?? []).flatMap((found) =>
      found.displayName && found.location
        ? [
            {
              id: found.id,
              name: found.displayName.text,
              address: found.shortFormattedAddress ?? '',
              distance: getDistance(spot, { lat: found.location.latitude, lng: found.location.longitude }),
              lat: found.location.latitude,
              lng: found.location.longitude,
            },
          ]
        : [],
    );
  },

  async details(id, session) {
    const query = new URLSearchParams({ languageCode: 'en', ...(session ? { sessionToken: session } : {}) });
    const found = await call<Details>(
      `/places/${encodeURIComponent(id)}?${query}`,
      'displayName,location,primaryType,types,formattedAddress,shortFormattedAddress,addressComponents',
    );
    if (!found.location || !found.displayName) throw notFound('Place not found');
    return {
      name: found.displayName.text,
      city:
        found.addressComponents?.find((part) => part.types.includes('locality'))?.longText ??
        found.addressComponents?.find((part) => part.types.includes('administrative_area_level_1'))
          ?.longText ??
        found.shortFormattedAddress ??
        '',
      category: categoryOf([found.primaryType ?? '', ...(found.types ?? [])]),
      lat: found.location.latitude,
      lng: found.location.longitude,
      address: found.formattedAddress ?? found.shortFormattedAddress,
      province: found.addressComponents?.find((part) => part.types.includes('administrative_area_level_1'))
        ?.longText,
      country: found.addressComponents?.find((part) => part.types.includes('country'))?.shortText,
      tags: found.types ?? [],
    };
  },
};
