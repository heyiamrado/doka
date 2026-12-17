import { getRandomBytes } from 'expo-crypto';

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const codeLength = 10;

export const newCode = () =>
  Array.from(getRandomBytes(codeLength), (byte) => alphabet[byte % alphabet.length]).join('');

export const cleanCode = (text: string) =>
  text
    .replace(/[^a-z0-9]/gi, '')
    .slice(0, codeLength)
    .toUpperCase();

export const showCode = (code: string) => (code.length > 5 ? `${code.slice(0, 5)}-${code.slice(5)}` : code);
