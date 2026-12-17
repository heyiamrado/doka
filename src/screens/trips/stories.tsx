import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useSeen } from '@/screens/story/seen';
import { useReels, type Reel } from '@/screens/story/use-reels';
import { Text, gold, radius, space, useTheme } from '@/ui';

const size = 64;

const rank = (reel: Reel) => (reel.kind === 'me' ? 0 : reel.kind === 'featured' ? 1 : 2);

export function Stories({ tripId }: { tripId: string }) {
  const { colors } = useTheme();
  const reels = useReels(tripId);
  const seen = useSeen((state) => state.ids);
  if (reels.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.bleed}
      contentContainerStyle={styles.row}
      accessibilityLabel="Trip stories"
    >
      {reels
        .map((reel) => ({ reel, fresh: reel.slides.some((slide) => !seen.includes(slide.id)) }))
        .sort((a, b) => Number(b.fresh) - Number(a.fresh) || rank(a.reel) - rank(b.reel))
        .map(({ reel, fresh }) => {
          const isFeatured = reel.kind === 'featured';
          const accent = isFeatured ? gold.base : colors.primary;
          const label = reel.kind === 'me' ? 'You' : (reel.name.split(/[ ,]/)[0] ?? reel.name);
          return (
            <Pressable
              key={reel.id}
              accessibilityRole="button"
              accessibilityLabel={`${isFeatured ? `Featured in ${reel.name}` : reel.kind === 'me' ? 'Your story' : `${reel.name}'s story`}, ${fresh ? 'new' : 'seen'}`}
              onPress={() =>
                router.push({
                  pathname: '/trip/[tripId]/story/[userId]',
                  params: { tripId, userId: reel.id },
                })
              }
              style={({ pressed }) => [styles.item, { opacity: pressed ? 0.7 : 1 }]}
            >
              <View
                style={[
                  styles.ring,
                  fresh
                    ? { borderColor: accent, borderWidth: 3 }
                    : { borderColor: isFeatured ? gold.light : colors.border, borderWidth: 1.5 },
                ]}
              >
                <Image
                  source={reel.slides.at(-1)?.source}
                  style={[styles.thumb, { backgroundColor: colors.fill, opacity: fresh ? 1 : 0.55 }]}
                  contentFit="cover"
                />
                {fresh ? (
                  <View style={[styles.tag, { backgroundColor: accent, borderColor: colors.bg }]}>
                    <Text
                      variant="caption"
                      style={[styles.tagText, { color: isFeatured ? gold.ink : colors.onPrimary }]}
                    >
                      {isFeatured ? '★ TOP' : 'NEW'}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text
                variant="caption"
                numberOfLines={1}
                tone={fresh ? 'default' : 'muted'}
                style={fresh ? styles.bold : undefined}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bleed: {
    marginHorizontal: -space.lg,
    flexGrow: 0,
  },
  row: {
    paddingHorizontal: space.lg,
    gap: space.md,
  },
  item: {
    width: size + 8,
    alignItems: 'center',
    gap: space.sm,
  },
  ring: {
    width: size + 8,
    height: size + 8,
    borderRadius: (size + 8) / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tag: {
    position: 'absolute',
    bottom: -8,
    alignSelf: 'center',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  bold: {
    fontWeight: '700',
  },
  thumb: {
    width: size - 4,
    height: size - 4,
    borderRadius: (size - 4) / 2,
  },
});
