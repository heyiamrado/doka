import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import type { Place } from '@/features/planning';
import { PlaceIcon } from '@/screens/stop/place-icon';
import { gold, legColors } from '@/ui';

import { placePhoto } from './image';

export function PlaceBackdrop({ place }: { place: Place }) {
  const photo = placePhoto(place.image);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {photo ? (
        <Image source={photo.source} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
      ) : (
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.fallback,
            { backgroundImage: `linear-gradient(150deg, ${legColors[0]} 0%, ${gold.night} 100%)` },
          ]}
        >
          <PlaceIcon category={place.category} color={gold.sheen} size={120} />
        </View>
      )}
      <View style={styles.scrim} />
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage:
      'linear-gradient(180deg, rgba(0, 0, 0, 0.3) 0%, transparent 28%, transparent 50%, rgba(0, 0, 0, 0.7) 100%)',
  },
});
