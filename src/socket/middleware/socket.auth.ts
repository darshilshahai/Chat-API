import { verifyToken } from '@/utils/jwt';
import { AppSocket } from '@/types';

export function socketAuthMiddleware(socket: AppSocket, next: (err?: Error) => void) {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    const payload = verifyToken(token);
    socket.data.userId = payload.userId;
    socket.data.username = payload.username;

    next();
  } catch {
    next(new Error('Invalid token'));
  }
}