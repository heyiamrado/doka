import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';

import { db } from '../db/client.js';
import { fxRate } from '../db/schema.js';
import { env } from '../env.js';
import { AppError } from '../errors.js';
import type { FxQuery } from '../schemas/fx.js';

const fresh = 12 * 60 * 60 * 1000;

const latest = z.object({
  result: z.literal('success'),
  time_last_update_unix: z.number(),
  rates: z.record(z.string(), z.number().positive()),
});

const unknown = () => new AppError(422, 'unknown_currency', 'No exchange rate for this currency');

const present = (row: { rate: number; asOf: Date }) => ({ rate: row.rate, asOf: row.asOf.toISOString() });

async function fetchRates(base: string) {
  const response = await fetch(`${env.FX_URL}/${base}`, { signal: AbortSignal.timeout(8000) });
  const body = await response.json().catch(() => ({}));
  if ((body as { result?: string }).result === 'error') throw unknown();
  const parsed = latest.safeParse(body);
  if (!response.ok || !parsed.success) throw new Error('Bad exchange rate response');
  const asOf = new Date(parsed.data.time_last_update_unix * 1000);
  const fetchedAt = new Date();
  const rows = Object.entries(parsed.data.rates)
    .filter(([quote]) => /^[A-Z]{3}$/.test(quote))
    .map(([quote, rate]) => ({ base, quote, rate, asOf, fetchedAt }));
  await db
    .insert(fxRate)
    .values(rows)
    .onConflictDoUpdate({
      target: [fxRate.base, fxRate.quote],
      set: {
        rate: sql.raw('excluded.rate'),
        asOf: sql.raw('excluded.as_of'),
        fetchedAt: sql.raw('excluded.fetched_at'),
      },
    });
  return rows;
}

export async function rate({ base, quote }: FxQuery) {
  if (base === quote) return { rate: 1, asOf: new Date().toISOString() };
  const [stored] = await db
    .select()
    .from(fxRate)
    .where(and(eq(fxRate.base, base), eq(fxRate.quote, quote)));
  if (stored && Date.now() - stored.fetchedAt.getTime() < fresh) return present(stored);
  try {
    const found = (await fetchRates(base)).find((row) => row.quote === quote);
    if (!found) throw unknown();
    return present(found);
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (stored) return present(stored);
    throw new AppError(502, 'fx_unavailable', 'Exchange rates are not available right now');
  }
}
