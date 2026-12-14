import { router, type Href } from 'expo-router';

import { Card, EmptyState, ListRow, Screen, Text, type MascotPose } from '@/ui';

export type PlaceholderLink = { label: string; href: Href };

type Props = {
  title: string;
  message: string;
  checkpoint: string;
  heading?: string;
  pose?: MascotPose;
  links?: PlaceholderLink[];
};

export function Placeholder({ title, message, checkpoint, heading, pose, links = [] }: Props) {
  return (
    <Screen title={heading}>
      <EmptyState title={title} message={message} pose={pose} />
      {links.length > 0 ? (
        <Card>
          {links.map((link) => (
            <ListRow key={link.label} title={link.label} onPress={() => router.push(link.href)} />
          ))}
        </Card>
      ) : null}
      <Text variant="caption" tone="muted" style={{ textAlign: 'center' }}>
        Coming in {checkpoint}
      </Text>
    </Screen>
  );
}
