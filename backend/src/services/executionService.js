import { Execution } from '../models/Execution.js';
import { runInContainer } from '../docker/executionEngine.js';
import { emitToExecution } from '../websocket/socketServer.js';
import { logger } from '../utils/logger.js';

const PREVIEW_LIMIT = 4000;
const CHUNK_LIMIT = 200;

const appendPreview = (current, value) => `${current}${value}`.slice(-PREVIEW_LIMIT);

const publish = (executionId, _socketId, event, payload) => {
  emitToExecution(executionId, event, payload);
};

export const createExecution = async ({ language, code }) =>
  Execution.create({
    language,
    codeSizeBytes: Buffer.byteLength(code, 'utf8'),
    status: 'queued'
  });

export const getExecution = (executionId) => Execution.findById(executionId).lean();

export const listRecentExecutions = () =>
  Execution.find({})
    .sort({ createdAt: -1 })
    .limit(20)
    .select('language status exitCode runtimeMs outputPreview createdAt finishedAt')
    .lean();

export const startExecution = async ({ executionId, socketId, language, code, stdin }) => {
  const start = Date.now();
  let outputPreview = '';
  const chunks = [];

  const pushChunk = async ({ stream, data }) => {
    outputPreview = appendPreview(outputPreview, data);
    if (chunks.length < CHUNK_LIMIT) {
      chunks.push({ stream, data, at: new Date() });
    }

    publish(executionId, socketId, 'execution:output', {
      executionId,
      stream,
      data,
      at: new Date().toISOString()
    });
  };

  await Execution.findByIdAndUpdate(executionId, {
    status: 'running',
    startedAt: new Date()
  });

  publish(executionId, socketId, 'execution:status', {
    executionId,
    status: 'running',
    at: new Date().toISOString()
  });

  try {
    const result = await runInContainer({
      language,
      code,
      stdin,
      onEvent: ({ type, data }) => pushChunk({ stream: type, data })
    });

    const runtimeMs = Date.now() - start;
    const status = result.outputLimitExceeded
      ? 'killed'
      : result.timedOut
        ? 'timeout'
        : result.exitCode === 0
          ? 'completed'
          : 'failed';

    await Execution.findByIdAndUpdate(executionId, {
      status,
      exitCode: result.exitCode,
      runtimeMs,
      outputPreview,
      chunks,
      finishedAt: new Date()
    });

    publish(executionId, socketId, 'execution:complete', {
      executionId,
      status,
      exitCode: result.exitCode,
      runtimeMs
    });
  } catch (error) {
    const runtimeMs = Date.now() - start;
    const message =
      error?.statusCode === 404
        ? 'Runner image is missing. Pull runtime images before executing.'
        : error.message;

    logger.error('Execution failed', { executionId, message, stack: error.stack });
    await pushChunk({ stream: 'system', data: `${message}\n` });

    await Execution.findByIdAndUpdate(executionId, {
      status: 'failed',
      runtimeMs,
      outputPreview,
      chunks,
      error: message,
      finishedAt: new Date()
    });

    publish(executionId, socketId, 'execution:complete', {
      executionId,
      status: 'failed',
      exitCode: null,
      runtimeMs,
      error: message
    });
  }
};
