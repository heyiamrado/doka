export const authKeys = {
  session: ['session'] as const,
  entry: ['entry'] as const,
  profile: (id: string) => ['profile', id] as const,
  username: (name: string) => ['username', name] as const,
};

export const playerKeys = {
  all: ['player'] as const,
  checkIns: (userId: string) => [...playerKeys.all, userId, 'check-ins'] as const,
};

export const destinationKeys = {
  search: (query: string) => ['destinations', 'search', query.trim().toLowerCase()] as const,
  provinces: (code: string) => ['destinations', 'provinces', code] as const,
  cities: (provinceId: string) => ['destinations', 'cities', provinceId] as const,
};

export const placeKeys = {
  link: (url: string, near?: { lat: number; lng: number }) =>
    ['place-link', url, near?.lat.toFixed(2), near?.lng.toFixed(2)] as const,
  all: ['places'] as const,
  address: (spot?: { lat: number; lng: number }) =>
    ['place-address', spot?.lat.toFixed(5), spot?.lng.toFixed(5)] as const,
  around: (spot?: { lat: number; lng: number }) =>
    ['place-around', spot?.lat.toFixed(2), spot?.lng.toFixed(2)] as const,
  nearby: (spot?: { lat: number; lng: number }, radius = 150) =>
    ['place-nearby', spot?.lat.toFixed(4), spot?.lng.toFixed(4), radius] as const,
  search: (query: string, area?: { lat: number; lng: number; countries: string[] }) =>
    ['place-search', query, area?.lat, area?.lng, area?.countries.join()] as const,
  root: ['place'] as const,
  one: (id: string) => [...placeKeys.root, id] as const,
  stars: (id: string) => [...placeKeys.one(id), 'stars'] as const,
  moments: (id: string) => [...placeKeys.one(id), 'moments'] as const,
};

export const tripKeys = {
  all: ['trips'] as const,
  list: () => [...tripKeys.all, 'list'] as const,
  code: (code: string) => [...tripKeys.all, 'code', code] as const,
  detail: (id: string) => [...tripKeys.all, id] as const,
  members: (id: string) => [...tripKeys.detail(id), 'members'] as const,
  days: (id: string) => [...tripKeys.detail(id), 'days'] as const,
  stops: (id: string) => [...tripKeys.detail(id), 'stops'] as const,
  money: (id: string) => [...tripKeys.detail(id), 'money'] as const,
  journey: (id: string) => [...tripKeys.detail(id), 'journey'] as const,
};

export const roadKeys = {
  all: ['road'] as const,
  path: (key: string) => [...roadKeys.all, key] as const,
  directions: (from: string, to: string) => [...roadKeys.all, 'directions', from, to] as const,
};

export const geoKeys = {
  name: (key: string) => ['geo-name', key] as const,
  country: (key: string) => ['geo-country', key] as const,
};
