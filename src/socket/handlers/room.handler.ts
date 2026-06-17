import { query } from '@/db';
import { AppSocket, AppServer } from '@/types';
import { getOnlineMembers } from './presence.handler';
import logger from '@/utils/logger';

export function registerRoomHandlers(io: AppServer, socket: AppSocket) {
  const { userId } = socket.data;

  socket.on('room:join', async ({ roomId }) => {
    try {
      // Verify membership
      const membership = await query(
        `SELECT 1 FROM room_members WHERE room_id = $1 AND user_id = $2`,
        [roomId, userId]
      );

      if (membership.rows.length === 0) {
        socket.emit('error', { message: 'Access denied or room not found' });
        return;
      }

      socket.join(roomId);

      // Fetch last 50 messages
      const messagesResult = await query<{
        id: string;
        content: string;
        type: string;
        created_at: string;
        sender_id: string;
        username: string;
      }>(
        `SELECT m.id, m.content, m.type, m.created_at, m.sender_id, u.username
         FROM messages m
         JOIN users u ON u.id = m.sender_id
         WHERE m.room_id = $1
         ORDER BY m.created_at DESC
         LIMIT 50`,
        [roomId]
      );

      const messages = messagesResult.rows.reverse().map((m) => ({
        id: m.id,
        roomId,
        senderId: m.sender_id,
        username: m.username,
        content: m.content,
        type: m.type,
        createdAt: m.created_at,
      }));

      // Get online members for this room
      const membersResult = await query<{ user_id: string }>(
        `SELECT user_id FROM room_members WHERE room_id = $1`,
        [roomId]
      );
      const memberIds = membersResult.rows.map((r) => r.user_id);
      const onlineMembers = await getOnlineMembers(memberIds);

      socket.emit('room:joined', { roomId, messages, onlineMembers });

      // Tell others in the room this user is online
      socket.to(roomId).emit('presence:update', { userId, status: 'online' });
    } catch (err) {
      logger.error('room:join error', err);
      socket.emit('error', { message: 'Failed to join room' });
    }
  });

  socket.on('room:leave', ({ roomId }) => {
    socket.leave(roomId);
  });
}