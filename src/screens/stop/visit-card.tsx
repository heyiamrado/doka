import { Alert } from 'react-native';

import type { Stop, Visit } from '@/features/planning';
import { Moments } from '@/screens/plan/moments';
import { Card, SegmentedControl, Text } from '@/ui';

type Props = {
  stop: Stop;
  canEdit: boolean;
  onChange?: (changes: { visit?: Visit; moments?: string[] }) => void;
};

const options = [
  { value: 'planned', label: 'Planned' },
  { value: 'arrived', label: 'Arrived' },
  { value: 'skipped', label: 'Skipped' },
];

export function VisitCard({ stop, canEdit, onChange }: Props) {
  const moments = stop.moments ?? [];
  const remove = (uri: string) =>
    Alert.alert('Remove this moment?', undefined, [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => onChange?.({ moments: moments.filter((item) => item !== uri) }),
      },
    ]);

  return (
    <Card>
      <Text variant="headline">Visit</Text>
      {canEdit ? (
        <SegmentedControl
          options={options}
          value={stop.visit ?? 'planned'}
          onChange={(value) => onChange?.({ visit: value === 'planned' ? undefined : (value as Visit) })}
        />
      ) : (
        <Text variant="body" tone="muted">
          {stop.visit === 'arrived' ? 'Arrived' : stop.visit === 'skipped' ? 'Skipped' : 'Planned'}
        </Text>
      )}
      {stop.visit === 'arrived' && (moments.length > 0 || canEdit) ? (
        <Moments
          uris={moments}
          size={88}
          onAdd={canEdit ? (uris) => onChange?.({ moments: [...moments, ...uris] }) : undefined}
          onOpen={canEdit ? remove : undefined}
        />
      ) : null}
    </Card>
  );
}
