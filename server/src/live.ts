import type { Server as HttpServer } from 'node:http';

import { fromNodeHeaders } from 'better-auth/node';
import { Server } from 'socket.io';
import { z } from 'zod';

import { auth } from './auth.js';
import { env } from './env.js';
import * as members from './services/members.js';

export type Topic = 'trip' | 'members' | 'itinerary' | 'budget' | 'money' | 'points' | 'photos';

const tripId = z.uuid();

const room = (id: string) => `trip:${id}`;

let io: Server | undefined;

export function attachLive(server: HttpServer) {
  io = new Server(server, {
    path: '/live',
    serveClient: false,
    cors: { origin: env.CORS_ORIGINS, credentials: true },
  });

  io.use(async (socket, next) => {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(socket.handshake.headers) });
    if (!session) return next(new Error('unauthenticated'));
    socket.data.userId = session.user.id;
    next();
  });

  io.on('connection', (socket) => {
    socket.on('watch', async (value: unknown, ack?: unknown) => {
      const id = tripId.safeParse(value);
      const role = id.success ? await members.roleOf(id.data, socket.data.userId as string) : undefined;
      if (id.success && role) await socket.join(room(id.data));
      if (typeof ack === 'function') ack(Boolean(role));
    });
    socket.on('unwatch', (value: unknown) => {
      if (typeof value === 'string') void socket.leave(room(value));
    });
  });

  return io;
}

export async function forget(id: string, userId: string) {
  const sockets = (await io?.in(room(id)).fetchSockets()) ?? [];
  sockets.filter((socket) => socket.data.userId === userId).forEach((socket) => socket.leave(room(id)));
}

export const announce = (id: string, topic: Topic) => {
  io?.to(room(id)).emit('changed', { tripId: id, topic });
};
