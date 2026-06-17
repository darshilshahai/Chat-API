import { query, db } from '@/db';
import { CreateRoomInput, CreateDirectRoomInput } from './rooms.schema';

export async function createRoom(input: CreateRoomInput, creatorId: string) {
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    const roomResult = await client.query<{ id: string }>(
      `INSERT INTO rooms (name, type, created_by)
       VALUES ($1, 'group', $2)
       RETURNING id`,
      [input.name, creatorId]
    );

    const roomId = roomResult.rows[0].id;

    await client.query(
      `INSERT INTO room_members (room_id, user_id, role)
       VALUES ($1, $2, 'admin')`,
      [roomId, creatorId]
    );

    await client.query('COMMIT');
    return { roomId };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function createDirectRoom(
  input: CreateDirectRoomInput,
  requesterId: string
) {
  const { targetUserId } = input;

  if (targetUserId === requesterId) {
    throw Object.assign(new Error('Cannot create a DM with yourself'), { status: 400 });
  }

  // Check if a direct room already exists between these two users
  const existing = await query<{ id: string }>(
    `SELECT r.id FROM rooms r
     JOIN room_members rm1 ON rm1.room_id = r.id AND rm1.user_id = $1
     JOIN room_members rm2 ON rm2.room_id = r.id AND rm2.user_id = $2
     WHERE r.type = 'direct'
     LIMIT 1`,
    [requesterId, targetUserId]
  );

  if (existing.rows.length > 0) {
    return { roomId: existing.rows[0].id, existing: true };
  }

  const client = await db.connect();

  try {
    await client.query('BEGIN');

    const roomResult = await client.query<{ id: string }>(
      `INSERT INTO rooms (type, created_by)
       VALUES ('direct', $1)
       RETURNING id`,
      [requesterId]
    );

    const roomId = roomResult.rows[0].id;

    await client.query(
      `INSERT INTO room_members (room_id, user_id, role) VALUES
       ($1, $2, 'admin'),
       ($1, $3, 'admin')`,
      [roomId, requesterId, targetUserId]
    );

    await client.query('COMMIT');
    return { roomId, existing: false };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function getUserRooms(userId: string) {
  const result = await query<{
    id: string;
    name: string | null;
    type: string;
    created_at: string;
    member_count: string;
  }>(
    `SELECT 
       r.id,
       r.name,
       r.type,
       r.created_at,
       COUNT(rm2.user_id) AS member_count
     FROM rooms r
     JOIN room_members rm ON rm.room_id = r.id AND rm.user_id = $1
     JOIN room_members rm2 ON rm2.room_id = r.id
     GROUP BY r.id
     ORDER BY r.created_at DESC`,
    [userId]
  );

  return result.rows;
}

export async function getRoomMembers(roomId: string, requesterId: string) {
  // Verify requester is a member of this room
  const membership = await query(
    `SELECT 1 FROM room_members WHERE room_id = $1 AND user_id = $2`,
    [roomId, requesterId]
  );

  if (membership.rows.length === 0) {
    throw Object.assign(new Error('Room not found or access denied'), { status: 403 });
  }

  const result = await query<{
    user_id: string;
    username: string;
    role: string;
    joined_at: string;
  }>(
    `SELECT rm.user_id, u.username, rm.role, rm.joined_at
     FROM room_members rm
     JOIN users u ON u.id = rm.user_id
     WHERE rm.room_id = $1
     ORDER BY rm.joined_at ASC`,
    [roomId]
  );

  return result.rows;
}