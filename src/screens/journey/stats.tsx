import { formatDistance, formatDuration } from '@/lib/units';
import { StatRow } from '@/ui';

type Props = {
  distance: number;
  seconds: number;
  legs: number;
  checkIns: number;
};

export function Stats({ distance, seconds, legs, checkIns }: Props) {
  return (
    <StatRow
      items={[
        { label: 'Distance', value: formatDistance(distance) },
        { label: 'Time', value: formatDuration(seconds) },
        { label: legs === 1 ? 'Leg' : 'Legs', value: String(legs) },
        { label: checkIns === 1 ? 'Check-in' : 'Check-ins', value: String(checkIns) },
      ]}
    />
  );
}
