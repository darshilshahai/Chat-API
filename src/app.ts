import express from 'express';
import authRoutes from '@/modules/auth/auth.routes';
import { errorHandler } from '@/middleware/error.middleware';
import roomsRoutes from './modules/rooms/rooms.routes';
import messagesRoutes from './modules/messages/messages.routes';

const app = express();

app.use(express.json());

app.get('/health', (_, res) => res.json({ status: 'ok' }));

app.use('/auth', authRoutes);
app.use('/rooms', roomsRoutes);
app.use('/rooms/:roomId/messages', messagesRoutes);

app.use(errorHandler);

export default app;