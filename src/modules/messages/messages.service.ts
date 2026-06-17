import { query } from '@/db';

export async function getRoomMessages(
  roomId: string,
  requesterId: string,
  cursor?: string,
  limit: number = 50
) {
  // Verify requester is a member
  const membership = await query(
    `SELECT 1 FROM room_members WHERE room_id = $1 AND user_id = $2`,
    [roomId, requesterId]
  );

  if (membership.rows.length === 0) {
    throw Object.assign(new Error('Room not found or access denied'), { status: 403 });
  }

  const params: any[] = [roomId, limit + 1];
  let cursorClause = '';

  if (cursor) {
    cursorClause = `AND m.created_at < $3`;
    params.push(cursor);
  }

  const result = await query<{
    id: string;
    content: string;
    type: string;
    created_at: string;
    sender_id: string;
    username: string;
  }>(
    `SELECT 
       m.id,
       m.content,
       m.type,
       m.created_at,
       m.sender_id,
       u.username
     FROM messages m
     JOIN users u ON u.id = m.sender_id
     WHERE m.room_id = $1
     ${cursorClause}
     ORDER BY m.created_at DESC
     LIMIT $2`,
    params
  );

  // Fetch limit+1 rows to know if more pages exist
  const hasMore = result.rows.length > limit;
  const messages = hasMore ? result.rows.slice(0, limit) : result.rows;
  const nextCursor = hasMore ? messages[messages.length - 1].created_at : null;

  return { messages, nextCursor, hasMore };
}