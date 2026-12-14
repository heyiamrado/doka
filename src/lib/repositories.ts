import { localAuth } from '@/features/auth/data/local-auth-repository';
import { localProfiles } from '@/features/auth/data/local-profile-repository';
import { localMoney } from '@/features/money/data/local-money-repository';
import { localItinerary } from '@/features/planning/data/local-itinerary-repository';
import { localTrips } from '@/features/planning/data/local-trip-repository';
import { resetToSeed } from '@/lib/local-db';

export const repositories = {
  auth: localAuth,
  profiles: localProfiles,
  trips: localTrips,
  itinerary: localItinerary,
  money: localMoney,
  demo: { reset: async () => resetToSeed() },
};
