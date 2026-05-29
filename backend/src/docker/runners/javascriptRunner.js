import { dockerImages } from '../../config/docker.js';

export const javascriptRunner = {
  image: dockerImages.javascript,
  command: ['sh', '-lc', 'node /workspace/main.js < /workspace/stdin.txt'],
  fileName: 'main.js'
};
