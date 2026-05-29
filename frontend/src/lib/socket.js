import { io } from 'socket.io-client';

export const createSocket = () =>
  io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000', {
    transports: ['websocket'],
    autoConnect: true
  });
