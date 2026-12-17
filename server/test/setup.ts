import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';

export async function setup() {
  const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL });
  await migrate(drizzle(pool), { migrationsFolder: 'drizzle' });
  await pool.query(
    'truncate users, sessions, accounts, verifications, invite_codes, places, places_usage, place_reports cascade',
  );
  await pool.end();
}
