import { OpenLocationCode } from 'open-location-code';

import type { LinkSpot } from './map-link';

type Spot = { lat: number; lng: number };

const codes = new OpenLocationCode();

const pattern = /(?<![\w+])([23456789CFGHJMPQRVWX]{2,8}\+[23456789CFGHJMPQRVWX]{0,3})(?![\w+])/i;

export function readPlusCode(
  input: string,
  townAt: (town: string) => Spot | undefined,
  near?: Spot,
): LinkSpot | undefined {
  const match = pattern.exec(input);
  const code = match?.[1]?.toUpperCase();
  if (!match || !code || !codes.isValid(code)) return undefined;
  const town = input.replace(match[0], ' ').replace(/^[\s,]+|[\s,]+$/g, '') || undefined;
  const base = (town && townAt(town)) || near;
  const full = codes.isFull(code) ? code : base && codes.recoverNearest(code, base.lat, base.lng);
  if (!full) return undefined;
  const { latitudeCenter: lat, longitudeCenter: lng } = codes.decode(full);
  return { kind: 'spot', lat, lng, code, address: town, isExact: true };
}
