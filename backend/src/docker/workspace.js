import fs from 'node:fs/promises';
import path from 'node:path';
import { nanoid } from 'nanoid';
import { env } from '../config/env.js';

export const createWorkspace = async ({ fileName, code, stdin }) => {
  await fs.mkdir(env.workspaceRoot, { recursive: true });
  const workspacePath = path.join(env.workspaceRoot, `exec-${Date.now()}-${nanoid(8)}`);
  await fs.mkdir(workspacePath, { recursive: true, mode: 0o777 });
  await fs.chmod(workspacePath, 0o777);
  await fs.writeFile(path.join(workspacePath, fileName), code, { encoding: 'utf8', mode: 0o644 });
  await fs.writeFile(path.join(workspacePath, 'stdin.txt'), stdin || '', {
    encoding: 'utf8',
    mode: 0o644
  });

  return workspacePath;
};

export const removeWorkspace = async (workspacePath) => {
  if (!workspacePath || !workspacePath.startsWith(env.workspaceRoot)) {
    return;
  }

  await fs.rm(workspacePath, { recursive: true, force: true });
};
