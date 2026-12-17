import { City, Country, State, type ICountry } from 'country-state-city';

export type Kind = 'country' | 'province' | 'city';

export type Destination = {
  id: string;
  kind: Kind;
  name: string;
  label: string;
  country: string;
  code: string;
  flag: string;
  currency: string;
  lat: number;
  lng: number;
  region?: string;
  provinceId?: string;
};

const usual: Record<string, string> = { KH: 'USD' };

const limit = 20;

const rank: Record<Kind, number> = { country: 0, province: 1, city: 2 };

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const base = (country: ICountry) => ({
  country: country.name,
  code: country.isoCode,
  flag: country.flag,
  currency: usual[country.isoCode] ?? country.currency,
});

const countries = new Map(Country.getAllCountries().map((country) => [country.isoCode, country]));

const ofCountry = (country: ICountry): Destination => ({
  id: country.isoCode,
  kind: 'country',
  name: country.name,
  label: country.name,
  ...base(country),
  lat: Number(country.latitude),
  lng: Number(country.longitude),
});

const states = new Map(State.getAllStates().map((state) => [`${state.countryCode}-${state.isoCode}`, state]));

const ofProvince = (id: string): Destination | undefined => {
  const state = states.get(id);
  const country = state && countries.get(state.countryCode);
  if (!state || !country || !state.latitude || !state.longitude) return undefined;
  return {
    id,
    kind: 'province',
    name: state.name,
    label: `${state.name}, ${country.name}`,
    ...base(country),
    lat: Number(state.latitude),
    lng: Number(state.longitude),
  };
};

let index: { text: string; item: () => Destination | undefined }[] | undefined;

const build = () => [
  ...[...countries.values()].map((country) => ({
    text: plain(country.name),
    item: () => ofCountry(country),
  })),
  ...[...states.keys()].map((id) => ({
    text: plain(states.get(id)?.name ?? ''),
    item: () => ofProvince(id),
  })),
  ...City.getAllCities().map((city) => ({
    text: plain(city.name),
    item: (): Destination | undefined => {
      const country = countries.get(city.countryCode);
      const provinceId = `${city.countryCode}-${city.stateCode}`;
      const region = states.get(provinceId)?.name;
      if (!country || !city.latitude || !city.longitude) return undefined;
      return {
        id: `${provinceId}-${city.name}`,
        kind: 'city',
        name: city.name,
        label: `${city.name}, ${country.name}`,
        ...base(country),
        lat: Number(city.latitude),
        lng: Number(city.longitude),
        region,
        provinceId,
      };
    },
  })),
];

export function search(query: string): Destination[] {
  const [head = '', tail] = plain(query)
    .split(',')
    .map((part) => part.trim());
  if (!head) return [];
  index ??= build();
  const scored = index.flatMap(({ text, item }) => {
    if (!text.includes(head)) return [];
    const found = item();
    if (!found || (tail && !plain(found.country).startsWith(tail))) return [];
    const score = text === head ? 0 : text.startsWith(head) ? 1 : 2;
    return [{ found, score }];
  });
  return scored
    .sort(
      (a, b) =>
        a.score - b.score ||
        rank[a.found.kind] - rank[b.found.kind] ||
        a.found.name.localeCompare(b.found.name),
    )
    .slice(0, limit)
    .map(({ found }) => found);
}

export function provinces(code: string): Destination[] {
  return State.getStatesOfCountry(code)
    .flatMap((state) => ofProvince(`${code}-${state.isoCode}`) ?? [])
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function cities(provinceId: string): Destination[] {
  const province = ofProvince(provinceId);
  if (!province) return [];
  const stateCode = provinceId.slice(province.code.length + 1);
  const country = countries.get(province.code);
  if (!country) return [];
  return City.getCitiesOfState(province.code, stateCode)
    .filter((city) => city.latitude && city.longitude)
    .map((city) => ({
      id: `${provinceId}-${city.name}`,
      kind: 'city' as const,
      name: city.name,
      label: `${city.name}, ${country.name}`,
      ...base(country),
      lat: Number(city.latitude),
      lng: Number(city.longitude),
      region: province.name,
      provinceId,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, 200);
}
