import { z } from 'zod';

export const getMessagesSchema = z.object({
    cursor: z.iso.datetime().optional(),
    limit: z.string().default('50').transform(Number).pipe(z.number().min(1).max(100)),
});

export type GetMessagesInput = z.infer<typeof getMessagesSchema>;