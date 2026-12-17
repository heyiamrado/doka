import { sql } from 'drizzle-orm';
import { Router } from 'express';

import { db } from '../db/client.js';

export const healthRoutes = Router();

healthRoutes.get('/', (_req, res) => {
  res.json({ status: 'ok' });
});

healthRoutes.get('/ready', async (_req, res) => {
  try {
    await db.execute(sql`select 1`);
    res.json({ status: 'ready' });
  } catch {
    res.status(503).json({ error: 'Database unavailable', code: 'not_ready' });
  }
});
