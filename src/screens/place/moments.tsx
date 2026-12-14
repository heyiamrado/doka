import { formatDistanceToNowStrict } from 'date-fns';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { useMoments } from '@/features/places';
import { Skeleton, Text, radius, space } from '@/ui';

export function Moments({ placeId }: { placeId: string }) {
  const moments = useMoments(placeId);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text variant="headline">Moments from travelers</Text>
        <Text variant="caption" tone="muted">
          Public photos shared at this place
        </Text>
      </View>
      {!moments.data ? (
        <Skeleton height={180} />
      ) : moments.data.length === 0 ? (
        <Text variant="callout" tone="muted">
          No public moments yet. Share a photo from your stop and switch it to Public.
        </Text>
      ) : (
        <View style={styles.grid}>
          {moments.data.map((moment) => (
            <View
              key={moment.id}
              style={styles.tile}
              accessible
              accessibilityLabel={`${moment.name}: ${moment.caption ?? 'Photo'}, ${formatDistanceToNowStrict(moment.takenAt)} ago`}
            >
              <Image
                source={moment.uri}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                transition={200}
              />
              <View style={styles.shade}>
                {moment.caption ? (
                  <Text variant="caption" numberOfLines={2} style={styles.caption}>
                    {moment.caption}
                  </Text>
                ) : null}
                <Text variant="caption" numberOfLines={1} style={styles.by}>
                  {moment.name} · {formatDistanceToNowStrict(moment.takenAt)} ago
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: space.md,
  },
  header: {
    gap: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  tile: {
    width: '48.5%',
    aspectRatio: 0.8,
    justifyContent: 'flex-end',
    borderRadius: radius.md,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#1b1f2e',
  },
  shade: {
    gap: 2,
    padding: space.sm,
    paddingTop: space.xl,
    backgroundImage: 'linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.75) 100%)',
  },
  caption: {
    color: '#ffffff',
    fontWeight: '600',
  },
  by: {
    color: 'rgba(255, 255, 255, 0.75)',
  },
});
