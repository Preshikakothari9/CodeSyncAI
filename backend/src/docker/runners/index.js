import { cppRunner } from './cppRunner.js';
import { javaRunner } from './javaRunner.js';
import { javascriptRunner } from './javascriptRunner.js';
import { pythonRunner } from './pythonRunner.js';

export const runners = {
  javascript: javascriptRunner,
  python: pythonRunner,
  cpp: cppRunner,
  java: javaRunner
};
