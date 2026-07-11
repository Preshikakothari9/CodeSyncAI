import http from 'node:http';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { initializeSocketServer } from './websocket/socketServer.js';
import { logger } from './utils/logger.js';

const app = createApp();
const server = http.createServer(app);

initializeSocketServer(server);

const start = async () => {
  await connectDatabase();

  server.listen(env.port, () => {
    logger.info(`API listening on port ${env.port}`);
  });
};

const shutdown = async (signal) => {
  logger.info(`Received ${signal}, shutting down`);
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start().catch((error) => {
  logger.error('Failed to start server', { stack: error.stack });
  process.exit(1);
});

