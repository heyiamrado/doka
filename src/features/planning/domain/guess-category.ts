import type { PlaceCategory } from './types';

const word = (list: string) => new RegExp(`(?<!\\p{L})(${list})(?!\\p{L})`, 'iu');

const words: [PlaceCategory, RegExp][] = [
  ['stay', word('hotel|guest ?house|hostel|resort|homestay|lodge|bungalows?|villa|boutique|motel|inn')],
  ['temple', word('temple|pagoda|wat|church|mosque|cathedral|shrine')],
  ['museum', word('museum|gallery|exhibition')],
  ['viewpoint', word('viewpoint|view point|lookout|sunset point|sunrise point')],
  ['beach', word('beach')],
  ['nature', word('park|waterfall|falls|mountain|island|cave|lake|river|garden|forest|national park')],
  ['landmark', word('palace|monument|statue|fortress|memorial|roundabout')],
  ['cafe', word('caf[eé]|coffee|bakery|tea')],
  ['bar', word('bar|pub|club|lounge|brewery|beer')],
  ['food', word('restaurant|kitchen|grill|bistro|noodle|pizza|bbq|food|eatery|diner')],
  ['market', word('market|night market')],
  ['shopping', word('mall|shop|store|mart|supermarket|souvenir')],
  ['transport', word('bus|station|airport|terminal|pier|port|taxi|ferry')],
  ['fuel', word('gas station|petrol|fuel')],
  ['money', word('atm|bank|exchange')],
  ['health', word('pharmacy|hospital|clinic|dental|dentist|medical')],
  ['activity', word('spa|massage|tour|tours|kayak|zipline|zip line|diving|dive|gym|golf')],
];

export const guessCategory = (name: string) => words.find(([, pattern]) => pattern.test(name))?.[0];
