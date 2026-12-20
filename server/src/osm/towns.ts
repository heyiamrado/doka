import { City, State } from 'country-state-city';

type Town = { name: string; province?: string; lat: number; lng: number };

export function townsIn(country: string): Town[] {
  const provinces = new Map(State.getStatesOfCountry(country).map((state) => [state.isoCode, state.name]));
  return (City.getCitiesOfCountry(country) ?? []).map((city) => ({
    name: city.name,
    province: provinces.get(city.stateCode),
    lat: Number(city.latitude),
    lng: Number(city.longitude),
  }));
}

export const nearestTown = (towns: Town[], spot: { lat: number; lng: number }) =>
  towns.reduce<Town | undefined>((best, town) => {
    const gap = (town.lat - spot.lat) ** 2 + (town.lng - spot.lng) ** 2;
    return !best || gap < (best.lat - spot.lat) ** 2 + (best.lng - spot.lng) ** 2 ? town : best;
  }, undefined);
