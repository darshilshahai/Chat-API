import { query } from '@/db';
import { AppSocket, AppServer, MessagePayload } from '@/types';
import logger from '@/utils/logger';

export function registerMessageHandlers(io: AppServer, socket: AppSocket) {
  const { userId, username } = socket.data;

  socket.on('message:send', async ({ roomId, content, idempotencyKey }) => {
    try {
      if (!content?.trim()) {
        socket.emit('error', { message: 'Message content cannot be empty' });
        return;
      }

      // Verify membership
      const membership = await query(
        `SELECT 1 FROM room_members WHERE room_id = $1 AND user_id = $2`,
        [roomId, userId]
      );

      if (membership.rows.length === 0) {
        socket.emit('error', { message: 'Access denied' });
        return;
      }

      // Insert with idempotency — duplicate sends are silently ignored
      const result = await query<{ id: string; created_at: string }>(
        `INSERT INTO messages (idempotency_key, room_id, sender_id, content)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (idempotency_key) DO UPDATE
           SET idempotency_key = EXCLUDED.idempotency_key
         RETURNING id, created_at`,
        [idempotencyKey, roomId, userId, content.trim()]
      );

      const saved = result.rows[0];

      const message: MessagePayload = {
        id: saved.id,
        roomId,
        senderId: userId,
        username,
        content: content.trim(),
        type: 'text',
        createdAt: saved.created_at,
      };

      // Emit to everyone in the room INCLUDING the sender
      // This confirms to the sender their message was saved
      io.to(roomId).emit('message:new', message);

      // Insert delivery receipts for all OTHER members asynchronously
      query(
        `INSERT INTO message_receipts (message_id, user_id, delivered_at)
         SELECT $1, rm.user_id, NOW()
         FROM room_members rm
         WHERE rm.room_id = $2 AND rm.user_id != $3
         ON CONFLICT DO NOTHING`,
        [saved.id, roomId, userId]
      ).catch((err) => logger.error('Receipt insert error', err));
    } catch (err) {
      logger.error('message:send error', err);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  socket.on('message:read', async ({ messageId, roomId }) => {
    try {
      await query(
        `UPDATE message_receipts
         SET read_at = NOW()
         WHERE message_id = $1 AND user_id = $2 AND read_at IS NULL`,
        [messageId, userId]
      );

      socket.to(roomId).emit('message:delivered', { messageId, userId });
    } catch (err) {
      logger.error('message:read error', err);
    }
  });
}