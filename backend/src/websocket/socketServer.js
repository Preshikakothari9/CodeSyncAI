import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let io;

export const initializeSocketServer = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: env.clientOrigins,
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    logger.debug('Socket connected', { socketId: socket.id });

    socket.on('execution:join', (executionId) => {
      if (executionId) {
        socket.join(`execution:${executionId}`);
      }
    });

    socket.on('disconnect', () => {
      logger.debug('Socket disconnected', { socketId: socket.id });
    });
  });

  return io;
};

export const emitToExecution = (executionId, event, payload) => {
  if (!io) {
    return;
  }

  io.to(`execution:${executionId}`).emit(event, payload);
};

export const joinSocketToExecution = async (socketId, executionId) => {
  if (!io || !socketId || !executionId) {
    return;
  }

  const socket = io.sockets.sockets.get(socketId);
  if (socket) {
    await socket.join(`execution:${executionId}`);
  }
};
