export type TripStatus = 'planning' | 'active' | 'completed' | 'archived';

export type Role = 'owner' | 'editor' | 'viewer';

export type PlaceCategory =
  | 'food'
  | 'cafe'
  | 'bar'
  | 'stay'
  | 'temple'
  | 'landmark'
  | 'museum'
  | 'nature'
  | 'beach'
  | 'viewpoint'
  | 'activity'
  | 'market'
  | 'shopping'
  | 'transport'
  | 'fuel'
  | 'money'
  | 'health'
  | 'other';

export type Origin = {
  name: string;
  lat: number;
  lng: number;
};

export type Trip = {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  currency: string;
  status: TripStatus;
  inviteCode?: string;
  budget?: number;
  origin?: Origin;
  createdBy: string;
};

export type Member = {
  id: string;
  tripId: string;
  userId?: string;
  name: string;
  role: Role;
  photo?: string;
};

export type TripInput = {
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  currency: string;
  budget?: number;
  origin?: Origin;
};

export type PlaceSuggestion = {
  id: string;
  name: string;
  address: string;
  distance?: number;
  lat?: number;
  lng?: number;
};

export type Address = {
  street?: string;
  village?: string;
  commune?: string;
  district?: string;
  city?: string;
  province?: string;
  postcode?: string;
  country?: string;
};

export type PlaceInput = Omit<Address, 'city'> & {
  name: string;
  city?: string;
  category: PlaceCategory;
  lat: number;
  lng: number;
  address?: string;
  link?: string;
};

export type ReportReason = 'wrong_spot' | 'closed' | 'not_real' | 'duplicate';

export type Day = {
  id: string;
  tripId: string;
  date: string;
};

export type Place = {
  id: string;
  name: string;
  city: string;
  category: PlaceCategory;
  lat: number;
  lng: number;
  radius: number;
  blurb?: string;
  image?: string;
  address?: string;
  street?: string;
  village?: string;
  commune?: string;
  district?: string;
  province?: string;
  postcode?: string;
  country?: string;
  phone?: string;
  website?: string;
  hours?: string[];
  tags?: string[];
  link?: string;
};

export type Stop = {
  id: string;
  tripId: string;
  dayId: string;
  placeId: string;
  position: string;
  time?: string;
  notes?: string;
  expectedCost: number;
  visit?: Visit;
  source?: 'check-in';
};

export type Visit = 'arrived' | 'skipped';

export type StopInput = {
  dayId: string;
  placeId: string;
  time?: string;
  notes?: string;
  expectedCost: number;
};
