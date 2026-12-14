import { digits } from '@/domain/money';

const perUsd: Record<string, number> = {
  USD: 1,
  KHR: 4100,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 150,
  KRW: 1350,
  THB: 35,
  IDR: 16000,
  SGD: 1.35,
  VND: 25000,
  AUD: 1.5,
};

export const demoRate = (from: string, to: string) => {
  const source = perUsd[from];
  const target = perUsd[to];
  return source && target ? target / source : undefined;
};

export const convert = (amount: number, from: string, to: string, rate: number) =>
  Math.round((amount / 10 ** digits(from)) * rate * 10 ** digits(to));
