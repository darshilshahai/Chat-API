import { Router } from 'express';
import { authenticate } from '@/middleware/auth.middleware';
import { validate } from '@/middleware/validate.middleware';
import { createRoomSchema, createDirectRoomSchema } from './rooms.schema';
import * as roomsController from './rooms.controller';

const router = Router();

router.use(authenticate); // all room routes require auth

router.post('/', validate(createRoomSchema), roomsController.createRoom);
router.post('/direct', validate(createDirectRoomSchema), roomsController.createDirectRoom);
router.get('/', roomsController.getUserRooms);
router.get('/:roomId/members', roomsController.getRoomMembers);

export default router;