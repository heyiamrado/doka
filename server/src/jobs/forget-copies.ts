import { pool } from '../db/client.js';
import { forgetCopies } from '../services/places/index.js';

try {
  console.log(`Forgot ${await forgetCopies()} provider places no stop uses`);
} finally {
  await pool.end();
}
