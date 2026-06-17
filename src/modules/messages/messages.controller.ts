import { Request, Response, NextFunction } from 'express';
import * as messagesService from './messages.service';
import { getMessagesSchema } from './messages.schema';

export async function getRoomMessages(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = getMessagesSchema.safeParse(req.query);

    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid query parameters',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const { cursor, limit } = parsed.data;

    const result = await messagesService.getRoomMessages(
      req.params.roomId as string,
      req.user!.userId,
      cursor,
      limit
    );

    res.json(result);
  } catch (err) {
    next(err);
  }
}