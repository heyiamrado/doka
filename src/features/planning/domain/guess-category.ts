import type { PlaceCategory } from './types';

const word = (list: string) => new RegExp(`(?<!\\p{L})(${list})(?!\\p{L})`, 'iu');

const words: [PlaceCategory, RegExp][] = [
  ['museum', word('museum|gallery|exhibition')],
  ['viewpoint', word('viewpoint|view point|lookout|sunset point|sunrise point')],
  ['nature', word('beach|park|waterfall|falls|mountain|island|cave|lake|river|garden|forest|national park')],
  ['landmark', word('temple|pagoda|wat|palace|monument|statue|church|mosque|cathedral|shrine|fortress')],
  [
    'food',
    word('restaurant|caf[eé]|coffee|bar|bakery|kitchen|grill|bistro|noodle|pizza|bbq|food|eatery|pub'),
  ],
  ['shopping', word('market|mall|shop|store|mart|supermarket|souvenir')],
];

export const guessCategory = (name: string) => words.find(([, pattern]) => pattern.test(name))?.[0];
