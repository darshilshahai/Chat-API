import {z} from 'zod';

export const createRoomSchema = z.object({
  name: z.string().trim().min(1).max(100),
});

export const createDirectRoomSchema = z.object({
    targetUserId: z.uuid(),
});

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type CreateDirectRoomInput = z.infer<typeof createDirectRoomSchema>;