import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { redis, redisSub } from '@/utils/redis';
import { registerPresenceHandlers } from './handlers/presence.handler';
import { registerRoomHandlers } from './handlers/room.handler';
import { registerMessageHandlers } from './handlers/message.handler';
import { setOnline } from './handlers/presence.handler';
import { AppServer } from '@/types';
import logger from '@/utils/logger';
import { Server as HttpServer } from 'http';
import { socketAuthMiddleware } from './middleware/socket.auth';

export function initSocket(httpServer: HttpServer): AppServer {
  const io = new Server(httpServer, {
    cors: {
      origin: '*', // lock this down in production
      methods: ['GET', 'POST'],
    },
  }) as AppServer;

  io.adapter(createAdapter(redis, redisSub));

  io.use(socketAuthMiddleware);

  io.on('connection', async (socket) => {
    const { userId, username } = socket.data;
    logger.info(`Socket connected: ${username} (${socket.id})`);

    try {
      await setOnline(userId);
    } catch (err) {
      logger.error('Failed to set presence on connect', err);
    }

    registerPresenceHandlers(io, socket);
    registerRoomHandlers(io, socket);
    registerMessageHandlers(io, socket);

    socket.on('disconnect', (reason) => {
      logger.info(`Socket disconnected: ${username} — ${reason}`);
    });
  });

  return io;
}