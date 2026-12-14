import type { ImageSource } from 'expo-image';

type Photo = { source: ImageSource; credit: string };

const photos: Record<string, Photo> = {
  'kampot-bridge': {
    source: require('../../../assets/images/places/kampot-bridge.jpg'),
    credit: 'Tartarin2009 · CC BY 2.0',
  },
  'bokor-hill': {
    source: require('../../../assets/images/places/bokor-hill.jpg'),
    credit: 'Myrmux · CC BY-SA 4.0',
  },
  'pepper-farm': {
    source: require('../../../assets/images/places/pepper-farm.jpg'),
    credit: 'PsamatheM · CC BY-SA 4.0',
  },
  'kep-crab': { source: require('../../../assets/images/places/kep-crab.jpg'), credit: 'Mx. Granger · CC0' },
  'paris-eiffel': {
    source: require('../../../assets/images/places/paris-eiffel.jpg'),
    credit: 'Getfunky Paris · CC BY 2.0',
  },
  'paris-louvre': {
    source: require('../../../assets/images/places/paris-louvre.jpg'),
    credit: 'Ank kumar · CC BY-SA 4.0',
  },
  'bali-tanahlot': {
    source: require('../../../assets/images/places/bali-tanahlot.jpg'),
    credit: 'CEphoto, Uwe Aranas · CC BY-SA 3.0',
  },
  'bali-terraces': {
    source: require('../../../assets/images/places/bali-terraces.jpg'),
    credit: 'Philip Nalangan · CC BY 4.0',
  },
  'phnompenh-palace': {
    source: require('../../../assets/images/places/phnompenh-palace.jpg'),
    credit: 'Nikin Kovilakath · CC BY 3.0',
  },
};

export const placePhoto = (key?: string) => (key ? photos[key] : undefined);
