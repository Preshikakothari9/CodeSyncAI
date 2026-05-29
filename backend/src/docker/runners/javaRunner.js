import { dockerImages } from '../../config/docker.js';

export const javaRunner = {
  image: dockerImages.java,
  command: ['sh', '-lc', 'javac /workspace/Main.java && java -cp /workspace Main < /workspace/stdin.txt'],
  fileName: 'Main.java'
};
