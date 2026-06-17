import { Socket as BaseSocket, Server } from 'socket.io';

export interface JwtPayload {
  userId: string;
  username: string;
}

export interface SocketData {
  userId: string;
  username: string;
}

export interface ServerToClientEvents {
  'message:new': (message: MessagePayload) => void;
  'message:delivered': (data: { messageId: string; userId: string }) => void;
  'presence:update': (data: { userId: string; status: 'online' | 'offline' }) => void;
  'room:joined': (data: { roomId: string; messages: MessagePayload[]; onlineMembers: string[] }) => void;
  'error': (data: { message: string }) => void;
}

export interface ClientToServerEvents {
  'room:join': (data: { roomId: string }) => void;
  'room:leave': (data: { roomId: string }) => void;
  'message:send': (data: { roomId: string; content: string; idempotencyKey: string }) => void;
  'message:read': (data: { messageId: string; roomId: string }) => void;
  'presence:ping': () => void;
}

export interface MessagePayload {
  id: string;
  roomId: string;
  senderId: string;
  username: string;
  content: string;
  type: string;
  createdAt: string;
}

export type AppSocket = BaseSocket<ClientToServerEvents, ServerToClientEvents, {}, SocketData>;
export type AppServer = Server<ClientToServerEvents, ServerToClientEvents, {}, SocketData>;

// Extends Express Request so req.user is typed everywhere
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

