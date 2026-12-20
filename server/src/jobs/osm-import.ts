import { createWriteStream } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { ReadableStream } from 'node:stream/web';

import { pool } from '../db/client.js';
import { env } from '../env.js';
import { importPlaces } from '../osm/import.js';
import { openFile } from '../osm/read.js';

async function download(url: string, file: string) {
  const response = await fetch(url, { headers: { 'User-Agent': 'DokaTrip/1.0 (trip planner)' } });
  if (!response.ok || !response.body) throw new Error(`Download failed: ${response.status}`);
  await pipeline(Readable.fromWeb(response.body as ReadableStream), createWriteStream(file));
}

const folder = await mkdtemp(join(tmpdir(), 'doka-osm-'));
try {
  const given = process.argv[2];
  const file = given ?? join(folder, 'extract.osm.pbf');
  if (!given) await download(env.OSM_EXTRACT_URL, file);
  const total = await importPlaces(openFile(file), env.OSM_COUNTRY);
  console.log(`Imported ${total} OpenStreetMap places for ${env.OSM_COUNTRY}`);
} finally {
  await rm(folder, { recursive: true, force: true });
  await pool.end();
}
