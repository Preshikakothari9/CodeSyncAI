import { dockerImages } from '../../config/docker.js';

export const pythonRunner = {
  image: dockerImages.python,
  command: ['sh', '-lc', 'python3 /workspace/main.py < /workspace/stdin.txt'],
  fileName: 'main.py'
};
