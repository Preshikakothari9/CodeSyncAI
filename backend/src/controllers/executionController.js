import { asyncHandler } from '../utils/errors.js';
import { listLanguages } from '../services/languageService.js';
import {
  createExecution,
  getExecution,
  listRecentExecutions,
  startExecution
} from '../services/executionService.js';
import { joinSocketToExecution } from '../websocket/socketServer.js';

export const getLanguages = asyncHandler(async (_req, res) => {
  res.json({ languages: listLanguages() });
});

export const getExecutionById = asyncHandler(async (req, res) => {
  const execution = await getExecution(req.params.id);

  if (!execution) {
    return res.status(404).json({ error: { message: 'Execution not found' } });
  }

  res.json({ execution });
});

export const getExecutionHistory = asyncHandler(async (_req, res) => {
  const executions = await listRecentExecutions();
  res.json({ executions });
});

export const executeCode = asyncHandler(async (req, res) => {
  const { language, code, stdin = '', socketId } = req.body;
  const execution = await createExecution({ language, code });
  await joinSocketToExecution(socketId, execution._id.toString());

  res.status(202).json({
    executionId: execution._id,
    status: execution.status
  });

  setImmediate(() => {
    startExecution({
      executionId: execution._id.toString(),
      socketId,
      language,
      code,
      stdin
    });
  });
});
