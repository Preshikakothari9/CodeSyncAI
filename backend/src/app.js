import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { executionRouter } from './routes/executionRoutes.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';
import { logger } from './utils/logger.js';

export const createApp = () => {
  const app = express();

  app.disable('x-powered-by');
  app.use(
    helmet({
      crossOriginEmbedderPolicy: false
    })
  );
  app.use(
    cors({
      origin: env.clientOrigins,
      credentials: true
    })
  );
  app.use(express.json({ limit: '96kb' }));
  app.use(express.urlencoded({ extended: false, limit: '32kb' }));
  app.use(
    morgan('tiny', {
      stream: {
        write: (message) => logger.http(message.trim())
      }
    })
  );

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'codeforge-backend' });
  });

  app.use('/api', executionRouter);
  app.use(notFound);
  app.use(errorHandler);

  return app;
};
