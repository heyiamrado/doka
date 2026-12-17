export type LinkSpot = {
  kind: 'spot';
  lat: number;
  lng: number;
  name?: string;
  address?: string;
  code?: string;
  isExact?: boolean;
};

export type MapLink = LinkSpot | { kind: 'open'; url: string };

const number = String.raw`(-?\d{1,3}(?:\.\d+)?)`;

const patterns = [
  new RegExp(String.raw`!3d${number}!4d${number}`),
  new RegExp(String.raw`@${number},${number}`),
  new RegExp(String.raw`[?&](?:q|query|ll|center|destination|daddr)=(?:loc:)?${number},\s*${number}`),
  new RegExp(String.raw`^\s*${number}\s*,\s*${number}\s*$`),
];

const short = /https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)\/[\w-]+/;

const placeLink = /https:\/\/(www\.)?google\.com\/maps\/place\/[^\s]+/;

const decode = (text: string) => {
  try {
    return decodeURIComponent(text.replace(/\+/g, ' '));
  } catch {
    return text;
  }
};

const nameIn = (text: string) => {
  const found = /\/maps\/place\/([^/@?]+)/.exec(text)?.[1];
  const name = found && decode(found).trim();
  return name && !/^-?\d/.test(name) ? name : undefined;
};

export function readMapLink(input: string): MapLink | undefined {
  const text = input.trim();
  const shortLink = short.exec(text)?.[0];
  if (shortLink) return { kind: 'open', url: shortLink };
  const plain = decode(text);
  for (const pattern of patterns) {
    const match = pattern.exec(plain);
    if (!match) continue;
    const lat = Number(match[1]);
    const lng = Number(match[2]);
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return undefined;
    const name = nameIn(plain);
    return name ? { kind: 'spot', lat, lng, name } : { kind: 'spot', lat, lng };
  }
  const place = placeLink.exec(text)?.[0];
  return place ? { kind: 'open', url: place } : undefined;
}

export const shareTitle = (text: string) =>
  text
    .split(/\n/)
    .map((line) => line.trim())
    .find((line) => line && !/https?:\/\//.test(line) && !/^-?\d/.test(line));
