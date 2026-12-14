import { addHours, differenceInMinutes, formatDistanceToNowStrict } from 'date-fns';

import type { Candidate, Rejection } from '@/features/gamification';
import { formatDistance } from '@/lib/units';

const ago = (iso: string) =>
  differenceInMinutes(new Date(), iso) < 1 ? 'just now' : `${formatDistanceToNowStrict(iso)} ago`;

export function reasonText({ reason, distance, place, lastAt }: Candidate) {
  if (reason === 'too_far' && distance !== undefined) {
    return {
      title: `Too far · ${formatDistance(distance)} (${place.radius} m needed)`,
      spoken: `Too far, ${formatDistance(distance)} away. Get within ${place.radius} metres to check in.`,
    };
  }
  if (reason === 'duplicate' && lastAt) {
    return {
      title: `Checked in ${ago(lastAt)} · again in ${formatDistanceToNowStrict(addHours(lastAt, 6))}`,
      spoken: `You checked in ${ago(lastAt)}. You can check in here again in ${formatDistanceToNowStrict(addHours(lastAt, 6))}.`,
    };
  }
  if (reason === 'trip_not_active') {
    return { title: "Trip isn't on today", spoken: 'Check-ins open while the trip is happening.' };
  }
  if (reason === 'no_position') {
    return {
      title: 'Location unknown · start your day',
      spoken: 'Start your day so Doka knows where you are.',
    };
  }
  return undefined;
}

export const rejectionText: Record<Rejection, string> = {
  too_far: "You're too far away to check in here.",
  duplicate: 'You already checked in here in the last 6 hours.',
  trip_not_active: "This trip isn't on today.",
  no_position: 'Doka needs your location first. Start your day.',
};
