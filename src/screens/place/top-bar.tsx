import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStars, useToggleStar } from '@/features/places';
import { Icon, Text, gold, radius, space, toast } from '@/ui';

export function TopBar({ placeId }: { placeId: string }) {
  const insets = useSafeAreaInsets();
  const { count, isStarred } = useStars(placeId);
  const toggle = useToggleStar(placeId);

  return (
    <View style={[styles.bar, { paddingTop: insets.top + space.sm }]} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => router.back()}
        style={({ pressed }) => [styles.round, { opacity: pressed ? 0.7 : 1 }]}
      >
        <Icon name={{ ios: 'chevron.left', android: 'arrow_back' }} size={20} color="#ffffff" />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isStarred ? 'Unstar this place' : 'Star this place'}
        accessibilityHint={`${count} ${count === 1 ? 'traveler' : 'travelers'} starred it`}
        accessibilityState={{ selected: isStarred, busy: toggle.isPending }}
        disabled={toggle.isPending}
        onPress={() =>
          toggle.mutate(undefined, {
            onSuccess: (starred) => toast(starred ? 'Starred' : 'Removed from starred'),
            onError: () => toast("Couldn't update the star.", { isError: true }),
          })
        }
        style={({ pressed }) => [
          styles.star,
          isStarred ? styles.starred : null,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Icon
          name={isStarred ? { ios: 'star.fill', android: 'star' } : { ios: 'star', android: 'star_border' }}
          size={18}
          color={isStarred ? gold.ink : '#ffffff'}
        />
        <Text variant="callout" style={[styles.count, isStarred ? styles.inkText : null]}>
          {isStarred ? 'Starred' : 'Star'} · {count}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
  },
  round: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  star: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    height: 40,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  starred: {
    backgroundImage: gold.foil,
  },
  count: {
    color: '#ffffff',
    fontWeight: '700',
  },
  inkText: {
    color: gold.ink,
  },
});
