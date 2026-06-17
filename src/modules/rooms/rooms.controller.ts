import { Request, Response, NextFunction } from 'express';
import * as roomsService from './rooms.service';
import { CreateRoomInput, CreateDirectRoomInput } from './rooms.schema';

export async function createRoom(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await roomsService.createRoom(
      req.body as CreateRoomInput,
      req.user!.userId
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function createDirectRoom(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await roomsService.createDirectRoom(
      req.body as CreateDirectRoomInput,
      req.user!.userId
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getUserRooms(req: Request, res: Response, next: NextFunction) {
  try {
    const rooms = await roomsService.getUserRooms(req.user!.userId);
    res.json({ rooms });
  } catch (err) {
    next(err);
  }
}

export async function getRoomMembers(req: Request, res: Response, next: NextFunction) {
  try {
    const members = await roomsService.getRoomMembers(
      req.params.roomId as string,
      req.user!.userId
    );
    res.json({ members });
  } catch (err) {
    next(err);
  }
}