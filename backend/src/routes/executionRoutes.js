import { Router } from 'express';
import {
  executeCode,
  getExecutionById,
  getExecutionHistory,
  getLanguages
} from '../controllers/executionController.js';
import { validateExecutionRequest } from '../middlewares/validateExecution.js';

export const executionRouter = Router();

executionRouter.get('/languages', getLanguages);
executionRouter.get('/executions', getExecutionHistory);
executionRouter.get('/execution/:id', getExecutionById);
executionRouter.post('/execute', validateExecutionRequest, executeCode);
