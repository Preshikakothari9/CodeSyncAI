import { io } from 'socket.io-client';

const socketBaseUrl =
  import.meta.env.VITE_SOCKET_URL || (import.meta.env.DEV ? 'http://localhost:4000' : '');

if (!socketBaseUrl) {
  throw new Error('Missing VITE_SOCKET_URL. Set it to your deployed backend URL.');
}

export const createSocket = () =>
  io(socketBaseUrl, {
    transports: ['websocket'],
    autoConnect: true
  });
