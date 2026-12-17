import { createServer } from 'node:http';

import { app } from './app.js';
import { attachLive } from './live.js';

export function startServer(port: number, onReady?: () => void) {
  const server = createServer(app);
  const live = attachLive(server);
  server.listen(port, onReady);
  return { server, live };
}
