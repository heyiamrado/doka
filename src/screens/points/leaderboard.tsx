import { StyleSheet, View } from 'react-native';

import type { Standing } from '@/features/gamification';
import { Avatar, Card, Text, radius, space, useTheme } from '@/ui';

export function Leaderboard({ standings, userId }: { standings: Standing[]; userId: string }) {
  const { colors } = useTheme();
  return (
    <Card>
      <Text variant="headline">Leaderboard</Text>
      {standings.map((row) => {
        const isMe = row.userId === userId;
        return (
          <View
            key={row.userId}
            style={[styles.row, isMe ? { backgroundColor: colors.primarySoft } : null]}
            accessible
            accessibilityLabel={`Rank ${row.rank}, ${row.name}${isMe ? ', you' : ''}, ${row.points} points, ${row.checkIns} check-ins`}
          >
            <View style={[styles.rank, { backgroundColor: row.rank === 1 ? colors.sun : colors.fill }]}>
              <Text variant="headline" style={row.rank === 1 ? { color: colors.text } : null}>
                {row.rank}
              </Text>
            </View>
            <Avatar name={row.name} size={36} />
            <View style={styles.grow}>
              <Text variant="headline" numberOfLines={1}>
                {isMe ? 'You' : row.name}
              </Text>
              <Text variant="caption" tone="muted">
                {row.checkIns} {row.checkIns === 1 ? 'check-in' : 'check-ins'}
              </Text>
            </View>
            <Text variant="headline" style={styles.points}>
              {row.points} pts
            </Text>
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.sm,
    marginHorizontal: -space.sm,
    borderRadius: radius.md,
  },
  rank: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grow: {
    flex: 1,
  },
  points: {
    fontVariant: ['tabular-nums'],
  },
});
