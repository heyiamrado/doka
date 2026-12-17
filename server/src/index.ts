import { pool } from './db/client.js';
import { env } from './env.js';
import { logger } from './middleware/logger.js';
import { startServer } from './server.js';

const { server, live } = startServer(env.PORT, () => {
  logger.logger.info({ port: env.PORT }, 'api listening');
});

const shutdown = (signal: string) => {
  logger.logger.info({ signal }, 'shutting down');
  setTimeout(() => process.exit(1), 10_000).unref();
  void live.close();
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
  server.closeIdleConnections();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
