import dotenv from 'dotenv';
import path from 'node:path';
import os from 'node:os';

dotenv.config();

const intFromEnv = (key, fallback) => {
  const value = Number.parseInt(process.env[key], 10);
  return Number.isFinite(value) ? value : fallback;
};

const clientOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: intFromEnv('PORT', 4000),
  clientOrigin: clientOrigins[0],
  clientOrigins,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/codeforge',
  dockerSocketPath:
    process.env.DOCKER_SOCKET_PATH ||
    (process.platform === 'win32' ? '//./pipe/docker_engine' : '/var/run/docker.sock'),
  workspaceRoot:
    process.env.WORKSPACE_ROOT || path.join(os.tmpdir(), 'codeforge-executions'),
  maxCodeSizeBytes: intFromEnv('MAX_CODE_SIZE_BYTES', 64 * 1024),
  maxStdinSizeBytes: intFromEnv('MAX_STDIN_SIZE_BYTES', 8 * 1024),
  maxOutputSizeBytes: intFromEnv('MAX_OUTPUT_SIZE_BYTES', 64 * 1024),
  execution: {
    timeoutMs: intFromEnv('EXECUTION_TIMEOUT_MS', 5000),
    memoryMb: intFromEnv('EXECUTION_MEMORY_MB', 128),
    cpuQuota: intFromEnv('EXECUTION_CPU_QUOTA', 100000),
    cpuPeriod: intFromEnv('EXECUTION_CPU_PERIOD', 100000),
    pidsLimit: intFromEnv('EXECUTION_PIDS_LIMIT', 64)
  }
};
