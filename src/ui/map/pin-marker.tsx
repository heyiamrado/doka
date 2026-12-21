import { Marker } from '@maplibre/maplibre-react-native';
import { Pressable } from 'react-native';

import { lngLat } from './base';
import { PlacePin } from './place-pin';
import type { MapPoint } from './types';

export function PinMarker({ pin, onPress }: { pin: MapPoint; onPress: () => void }) {
  return (
    <Marker id={pin.id} lngLat={lngLat(pin)} anchor="bottom">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${pin.label}. Opens details.`}
        onPress={onPress}
        hitSlop={6}
      >
        <PlacePin glyph={pin.glyph} tint={pin.tint} isFeatured={pin.isFeatured} />
      </Pressable>
    </Marker>
  );
}
