import { env } from '../config/env.js';
import { languageCatalog } from '../services/languageService.js';
import { AppError } from '../utils/errors.js';

export const validateExecutionRequest = (req, _res, next) => {
  const { language, code, stdin = '', socketId } = req.body || {};

  if (!languageCatalog[language]) {
    return next(new AppError('Unsupported language', 400, { allowed: Object.keys(languageCatalog) }));
  }

  if (typeof code !== 'string' || code.trim().length === 0) {
    return next(new AppError('Code is required', 400));
  }

  if (Buffer.byteLength(code, 'utf8') > env.maxCodeSizeBytes) {
    return next(new AppError('Code payload is too large', 413, { maxBytes: env.maxCodeSizeBytes }));
  }

  if (typeof stdin !== 'string') {
    return next(new AppError('stdin must be a string', 400));
  }

  if (Buffer.byteLength(stdin, 'utf8') > env.maxStdinSizeBytes) {
    return next(new AppError('stdin payload is too large', 413, { maxBytes: env.maxStdinSizeBytes }));
  }

  if (socketId !== undefined && typeof socketId !== 'string') {
    return next(new AppError('socketId must be a string', 400));
  }

  next();
};
