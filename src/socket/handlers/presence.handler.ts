import { redis } from '@/utils/redis';
import { AppSocket, AppServer } from '@/types';
import logger from '@/utils/logger';

const PRESENCE_TTL = 30; // seconds

export function presenceKey(userId: string) {
  return `presence:${userId}`;
}

export async function setOnline(userId: string) {
  await redis.setex(presenceKey(userId), PRESENCE_TTL, '1');
}

export async function setOffline(userId: string) {
  await redis.del(presenceKey(userId));
}

export async function isOnline(userId: string): Promise<boolean> {
  const result = await redis.exists(presenceKey(userId));
  return result === 1;
}

export async function getOnlineMembers(userIds: string[]): Promise<string[]> {
  if (userIds.length === 0) return [];
  const pipeline = redis.pipeline();
  userIds.forEach((id) => pipeline.exists(presenceKey(id)));
  const results = await pipeline.exec();
  return userIds.filter((_, i) => results?.[i]?.[1] === 1);
}

export function registerPresenceHandlers(io: AppServer, socket: AppSocket) {
  const { userId } = socket.data;

  // Heartbeat — client calls this every 20s to keep presence alive
  socket.on('presence:ping', async () => {
    try {
      await redis.expire(presenceKey(userId), PRESENCE_TTL);
    } catch (err) {
      logger.error('Presence ping error', err);
    }
  });

  socket.on('disconnecting', async () => {
    try {
      await setOffline(userId);

      // socket.rooms still contains the rooms at this point (before disconnect)
      for (const roomId of socket.rooms) {
        if (roomId === socket.id) continue; // skip the default room (socket's own ID)
        socket.to(roomId).emit('presence:update', { userId, status: 'offline' });
      }
    } catch (err) {
      logger.error('Presence disconnect error', err);
    }
  });
}