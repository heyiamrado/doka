import { localAuth } from '@/features/auth/data/local-auth-repository';
import { localProfiles } from '@/features/auth/data/local-profile-repository';
import { localCheckIns } from '@/features/gamification/data/local-check-in-repository';
import { localJourney } from '@/features/journey/data/local-journey-repository';
import { localMoney } from '@/features/money/data/local-money-repository';
import { localItinerary } from '@/features/planning/data/local-itinerary-repository';
import { localTrips } from '@/features/planning/data/local-trip-repository';
import { localPlaces } from '@/features/places/data/local-place-repository';
import { resetToSeed } from '@/lib/local-db';

export const repositories = {
  auth: localAuth,
  profiles: localProfiles,
  trips: localTrips,
  itinerary: localItinerary,
  money: localMoney,
  journey: localJourney,
  checkIns: localCheckIns,
  places: localPlaces,
  demo: { reset: async () => resetToSeed() },
};
