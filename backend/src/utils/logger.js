import winston from 'winston';
import { env } from '../config/env.js';

const formats = [
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
];

if (env.nodeEnv !== 'production') {
  formats.push(
    winston.format.printf(({ level, message, timestamp, stack, ...meta }) => {
      const rest = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
      return `${timestamp} ${level}: ${stack || message}${rest}`;
    })
  );
}

export const logger = winston.createLogger({
  level: env.nodeEnv === 'production' ? 'info' : 'debug',
  format: winston.format.combine(...formats),
  transports: [new winston.transports.Console()]
});
