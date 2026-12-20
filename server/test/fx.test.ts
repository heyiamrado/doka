import { inArray } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { db } from '../src/db/client.js';
import { fxRate } from '../src/db/schema.js';
import { api, signUp } from './helpers.js';

const bases = ['USD', 'EUR'];

const reply = (body: object, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const usd = {
  result: 'success',
  time_last_update_unix: 1797724800,
  rates: { USD: 1, KHR: 4073.9, THB: 34.2 },
};

describe('exchange rates', () => {
  beforeEach(() => db.delete(fxRate).where(inArray(fxRate.base, bases)));
  afterEach(() => vi.restoreAllMocks());

  it('fetches the day’s rates once and answers from the copy for 12 hours', async () => {
    const { cookie } = await signUp();
    const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply(usd));
    const first = await api().get('/api/v1/fx?base=USD&quote=KHR').set('Cookie', cookie);
    expect(first.status).toBe(200);
    expect(first.body).toEqual({ rate: 4073.9, asOf: '2026-12-20T00:00:00.000Z' });
    const second = await api().get('/api/v1/fx?base=USD&quote=THB').set('Cookie', cookie);
    expect(second.body.rate).toBe(34.2);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(String(fetcher.mock.calls[0]?.[0])).toMatch(/\/USD$/);
  });

  it('answers 1 for the same currency without asking anyone', async () => {
    const { cookie } = await signUp();
    const fetcher = vi.spyOn(globalThis, 'fetch');
    const same = await api().get('/api/v1/fx?base=KHR&quote=KHR').set('Cookie', cookie);
    expect(same.body.rate).toBe(1);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('keeps using the last rate when the source is down, and says so when there is none', async () => {
    const { cookie } = await signUp();
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('down'));
    const none = await api().get('/api/v1/fx?base=EUR&quote=KHR').set('Cookie', cookie);
    expect(none.status).toBe(502);
    expect(none.body.code).toBe('fx_unavailable');
    const old = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    await db.insert(fxRate).values({ base: 'EUR', quote: 'KHR', rate: 4400, asOf: old, fetchedAt: old });
    const stale = await api().get('/api/v1/fx?base=EUR&quote=KHR').set('Cookie', cookie);
    expect(stale.status).toBe(200);
    expect(stale.body.rate).toBe(4400);
  });

  it('refuses unknown currencies and bad codes', async () => {
    const { cookie } = await signUp();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply(usd));
    const missing = await api().get('/api/v1/fx?base=USD&quote=XYZ').set('Cookie', cookie);
    expect(missing.status).toBe(422);
    expect(missing.body.code).toBe('unknown_currency');
    expect((await api().get('/api/v1/fx?base=usd&quote=KHR').set('Cookie', cookie)).status).toBe(400);
    expect((await api().get('/api/v1/fx?base=USD').set('Cookie', cookie)).status).toBe(400);
  });

  it('needs a session', async () => {
    expect((await api().get('/api/v1/fx?base=USD&quote=KHR')).status).toBe(401);
  });
});
