import { localAuth } from '@/features/auth/data/local-auth-repository';
import { localProfiles } from '@/features/auth/data/local-profile-repository';
import { localItinerary } from '@/features/planning/data/local-itinerary-repository';
import { localTrips } from '@/features/planning/data/local-trip-repository';
import { resetToSeed } from '@/lib/local-db';

export const repositories = {
  auth: localAuth,
  profiles: localProfiles,
  trips: localTrips,
  itinerary: localItinerary,
  demo: { reset: async () => resetToSeed() },
};
