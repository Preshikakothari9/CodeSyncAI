import { PassThrough } from 'node:stream';
import { docker } from './dockerClient.js';
import { baseContainerConfig } from './securityPolicy.js';
import { createWorkspace, removeWorkspace } from './workspace.js';
import { runners } from './runners/index.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

const MAX_CHUNK_BYTES = 4096;

const truncateChunk = (buffer) => {
  if (buffer.length <= MAX_CHUNK_BYTES) {
    return buffer.toString('utf8');
  }

  return `${buffer.subarray(0, MAX_CHUNK_BYTES).toString('utf8')}\n[chunk truncated]\n`;
};

export const runInContainer = async ({ language, code, stdin, onEvent }) => {
  const runner = runners[language];
  if (!runner) {
    throw new AppError('Unsupported language', 400);
  }

  let workspacePath;
  let container;
  let didTimeout = false;
  let outputLimitExceeded = false;
  let outputBytes = 0;
  let timeoutHandle;

  const emit = (event) => onEvent?.(event);
  const killContainer = async (reason) => {
    if (!container) {
      return;
    }

    try {
      await container.kill();
    } catch (error) {
      if (error.statusCode !== 304) {
        logger.warn(`Failed to kill container after ${reason}`, { message: error.message });
      }
    }
  };

  const handleOutput = (stream, chunk) => {
    if (outputLimitExceeded) {
      return;
    }

    outputBytes += chunk.length;

    if (outputBytes > env.maxOutputSizeBytes) {
      outputLimitExceeded = true;
      emit({
        type: 'system',
        data: `output limit exceeded after ${env.maxOutputSizeBytes} bytes; execution killed\n`
      });
      killContainer('output limit');
      return;
    }

    emit({ type: stream, data: truncateChunk(chunk) });
  };

  try {
    workspacePath = await createWorkspace({ fileName: runner.fileName, code, stdin });
    emit({ type: 'system', data: `workspace prepared for ${language}\n` });

    container = await docker.createContainer(
      baseContainerConfig({
        image: runner.image,
        command: runner.command,
        workspacePath
      })
    );

    const attachStream = await container.attach({
      stream: true,
      stdout: true,
      stderr: true,
      stdin: false
    });
    const streamClosed = new Promise((resolve) => {
      attachStream.once('end', resolve);
      attachStream.once('close', resolve);
      attachStream.once('error', resolve);
    });

    const stdout = new PassThrough();
    const stderr = new PassThrough();

    docker.modem.demuxStream(attachStream, stdout, stderr);

    stdout.on('data', (chunk) => handleOutput('stdout', chunk));
    stderr.on('data', (chunk) => handleOutput('stderr', chunk));

    await container.start();

    timeoutHandle = setTimeout(async () => {
      didTimeout = true;
      emit({ type: 'system', data: `execution timed out after ${env.execution.timeoutMs}ms\n` });
      await killContainer('timeout');
    }, env.execution.timeoutMs);

    const result = await container.wait();
    clearTimeout(timeoutHandle);
    await Promise.race([streamClosed, new Promise((resolve) => setTimeout(resolve, 250))]);

    return {
      exitCode: result.StatusCode,
      timedOut: didTimeout,
      outputLimitExceeded
    };
  } finally {
    clearTimeout(timeoutHandle);

    if (container) {
      try {
        await container.remove({ force: true });
      } catch (error) {
        logger.warn('Failed to remove execution container', { message: error.message });
      }
    }

    try {
      await removeWorkspace(workspacePath);
    } catch (error) {
      logger.warn('Failed to remove execution workspace', { message: error.message, workspacePath });
    }
  }
};
