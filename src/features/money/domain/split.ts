export type SplitInput =
  | { method: 'equal'; memberIds: string[] }
  | { method: 'exact'; amounts: Record<string, number> }
  | { method: 'percent'; percents: Record<string, number> }
  | { method: 'shares'; shares: Record<string, number> };

export function weightsOf(input: SplitInput): Record<string, number> {
  if (input.method === 'equal') return Object.fromEntries(input.memberIds.map((id) => [id, 1]));
  if (input.method === 'exact') return input.amounts;
  if (input.method === 'percent') return input.percents;
  return input.shares;
}

export function allocate(total: number, weights: Record<string, number>): Record<string, number> {
  const entries = Object.entries(weights)
    .filter(([, weight]) => weight > 0)
    .sort(([a], [b]) => (a < b ? -1 : 1));
  const sum = entries.reduce((acc, [, weight]) => acc + weight, 0);
  if (sum === 0) return {};
  const raw = entries.map(([id, weight]) => ({ id, value: (total * weight) / sum }));
  const shares = Object.fromEntries(raw.map(({ id, value }) => [id, Math.floor(value)]));
  const left = total - Object.values(shares).reduce((acc, value) => acc + value, 0);
  [...raw]
    .sort((a, b) => b.value - Math.floor(b.value) - (a.value - Math.floor(a.value)) || (a.id < b.id ? -1 : 1))
    .slice(0, left)
    .forEach(({ id }) => {
      shares[id] = (shares[id] ?? 0) + 1;
    });
  return shares;
}

export type SplitCheck = { isValid: boolean; remaining: number };

export function checkSplit(amount: number, input: SplitInput): SplitCheck {
  const values = Object.values(weightsOf(input));
  const sum = values.reduce((acc, value) => acc + value, 0);
  const isPositive = values.every((value) => value >= 0) && sum > 0;
  if (input.method === 'exact') return { isValid: isPositive && sum === amount, remaining: amount - sum };
  if (input.method === 'percent')
    return { isValid: isPositive && Math.abs(sum - 100) < 0.01, remaining: 100 - sum };
  return { isValid: isPositive, remaining: 0 };
}
