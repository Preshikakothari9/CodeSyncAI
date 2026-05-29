import { dockerImages } from '../../config/docker.js';

export const cppRunner = {
  image: dockerImages.cpp,
  command: [
    'sh',
    '-lc',
    'g++ /workspace/main.cpp -O2 -std=c++17 -pipe -o /workspace/main && /workspace/main < /workspace/stdin.txt'
  ],
  fileName: 'main.cpp'
};
