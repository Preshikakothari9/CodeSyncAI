import { env } from '../config/env.js';

export const buildSecureHostConfig = (workspacePath) => ({
  AutoRemove: false,
  NetworkMode: 'none',
  ReadonlyRootfs: true,
  Memory: env.execution.memoryMb * 1024 * 1024,
  MemorySwap: env.execution.memoryMb * 1024 * 1024,
  CpuPeriod: env.execution.cpuPeriod,
  CpuQuota: env.execution.cpuQuota,
  PidsLimit: env.execution.pidsLimit,
  CapDrop: ['ALL'],
  SecurityOpt: ['no-new-privileges'],
  Binds: [`${workspacePath}:/workspace:rw`],
  Tmpfs: {
    '/tmp': 'rw,nosuid,nodev,noexec,size=64m'
  }
});

export const baseContainerConfig = ({ image, command, workspacePath }) => ({
  Image: image,
  Cmd: command,
  WorkingDir: '/workspace',
  User: '1000:1000',
  AttachStdout: true,
  AttachStderr: true,
  AttachStdin: false,
  OpenStdin: false,
  Tty: false,
  NetworkDisabled: true,
  Env: ['HOME=/workspace', 'PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin'],
  HostConfig: buildSecureHostConfig(workspacePath)
});
