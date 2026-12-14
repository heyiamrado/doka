import { useEffect, useState } from 'react';
import { Marker } from 'react-native-maps';

import { PlacePin, pinHeight } from './place-pin';
import type { MapPoint } from './types';

export function PinMarker({ pin, onPress }: { pin: MapPoint; onPress?: () => void }) {
  const [isDrawn, setDrawn] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDrawn(true), 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Marker
      coordinate={{ latitude: pin.lat, longitude: pin.lng }}
      anchor={{ x: 0.5, y: 1 }}
      centerOffset={{ x: 0, y: -pinHeight(pin.isFeatured) / 2 }}
      zIndex={pin.isFeatured ? 2 : 1}
      onPress={onPress}
      tracksViewChanges={!isDrawn}
      accessibilityLabel={`${pin.label}. Opens details.`}
    >
      <PlacePin glyph={pin.glyph} isFeatured={pin.isFeatured} />
    </Marker>
  );
}
