export const categories = [
  'landmark',
  'museum',
  'nature',
  'viewpoint',
  'food',
  'shopping',
  'other',
  'cafe',
  'bar',
  'stay',
  'temple',
  'beach',
  'activity',
  'market',
  'transport',
  'fuel',
  'money',
  'health',
] as const;

export type Category = (typeof categories)[number];
