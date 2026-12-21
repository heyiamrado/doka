import { apiAuth } from '@/features/auth/data/api-auth-repository';
import { apiProfiles } from '@/features/auth/data/api-profile-repository';
import { localAuth } from '@/features/auth/data/local-auth-repository';
import { localProfiles } from '@/features/auth/data/local-profile-repository';
import { apiCheckIns } from '@/features/gamification/data/api-check-in-repository';
import { localCheckIns } from '@/features/gamification/data/local-check-in-repository';
import { apiJourney } from '@/features/journey/data/api-journey-repository';
import { localJourney } from '@/features/journey/data/local-journey-repository';
import { apiMoney } from '@/features/money/data/api-money-repository';
import { localMoney } from '@/features/money/data/local-money-repository';
import { apiTrips } from '@/features/planning/data/api-trip-repository';
import { apiDestinations } from '@/features/planning/data/api-destination-repository';
import { localDestinations } from '@/features/planning/data/local-destination-repository';
import { apiItinerary } from '@/features/planning/data/api-itinerary-repository';
import { localItinerary } from '@/features/planning/data/local-itinerary-repository';
import { localTrips } from '@/features/planning/data/local-trip-repository';
import { apiPlaces } from '@/features/places/data/api-place-repository';
import { localPlaces } from '@/features/places/data/local-place-repository';
import { hasApi } from '@/lib/env';
import { resetToSeed } from '@/lib/local-db';

export const repositories = {
  auth: hasApi() ? apiAuth : localAuth,
  profiles: hasApi() ? apiProfiles : localProfiles,
  trips: hasApi() ? apiTrips : localTrips,
  itinerary: hasApi() ? apiItinerary : localItinerary,
  destinations: hasApi() ? apiDestinations : localDestinations,
  money: hasApi() ? apiMoney : localMoney,
  journey: hasApi() ? apiJourney : localJourney,
  checkIns: hasApi() ? apiCheckIns : localCheckIns,
  places: hasApi() ? apiPlaces : localPlaces,
  demo: { reset: async () => resetToSeed() },
};
