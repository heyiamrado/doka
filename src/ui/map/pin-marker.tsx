import { Marker } from 'react-native-maps';

import { PlacePin, pinHeight } from './place-pin';
import type { MapPoint } from './types';
import { useDrawn } from './use-drawn';

export function PinMarker({ pin }: { pin: MapPoint }) {
  const isDrawn = useDrawn();

  return (
    <Marker
      coordinate={{ latitude: pin.lat, longitude: pin.lng }}
      anchor={{ x: 0.5, y: 1 }}
      centerOffset={{ x: 0, y: -pinHeight(pin.isFeatured) / 2 }}
      zIndex={pin.isFeatured ? 2 : 1}
      identifier={pin.id}
      tracksViewChanges={!isDrawn}
      accessibilityLabel={`${pin.label}. Opens details.`}
    >
      <PlacePin glyph={pin.glyph} isFeatured={pin.isFeatured} />
    </Marker>
  );
}
