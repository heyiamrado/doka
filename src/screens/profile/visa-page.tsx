import { format } from 'date-fns';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Trip } from '@/features/planning';
import { toDate } from '@/lib/dates';
import { InkStamp } from '@/screens/trips/ink-stamp';
import { codeOf, colorFor } from '@/screens/trips/stamp';
import { Text, radius, space } from '@/ui';

import { Guilloche } from './guilloche';

const paper = '#FFFDF8';
const faint = '#7A86A3';
const tilts = [-12, 8, -4, 14, -9, 5];
const drops = [0, 14, 4, 18, 2, 10];

export function VisaPage({ trips }: { trips: Trip[] }) {
  return (
    <View style={styles.page}>
      <Guilloche />
      <View style={styles.head}>
        <Text variant="caption" style={styles.caps}>
          VISAS
        </Text>
        <Text variant="caption" style={styles.caps}>
          PAGE 02
        </Text>
      </View>
      {trips.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.ghost}>
            <Text variant="caption" style={styles.caps}>
              YOUR FIRST
            </Text>
            <Text variant="caption" style={styles.caps}>
              STAMP
            </Text>
          </View>
          <Text variant="callout" style={styles.note}>
            Start a trip and Doka stamps it here.
          </Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {trips.map((trip, index) => (
            <Pressable
              key={trip.id}
              accessibilityRole="button"
              accessibilityLabel={`${trip.name}, ${trip.destination}`}
              onPress={() => router.push(`/trip/${trip.id}/plan`)}
              style={({ pressed }) => [
                styles.cell,
                { marginTop: drops[index % drops.length], opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <InkStamp
                top={codeOf(trip.destination.split(',')[0] ?? trip.destination)}
                bottom={format(toDate(trip.startDate), 'MMM yy').toUpperCase()}
                color={colorFor(trip.id)}
                tilt={tilts[index % tilts.length]}
                size={86}
              />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: paper,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E3DCCB',
    padding: space.md,
    overflow: 'hidden',
    gap: space.sm,
  },
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  caps: {
    color: faint,
    letterSpacing: 2,
    fontWeight: '700',
    fontSize: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    rowGap: space.sm,
    paddingBottom: space.md,
  },
  cell: {
    width: '30%',
    alignItems: 'center',
  },
  empty: {
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.lg,
  },
  ghost: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#C9CFDD',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-10deg' }],
  },
  note: {
    color: faint,
  },
});
