import { Router } from 'express';
import { authenticate } from '@/middleware/auth.middleware';
import * as messagesController from './messages.controller';

const router = Router({ mergeParams: true });

router.use(authenticate);

router.get('/', messagesController.getRoomMessages);

export default router;