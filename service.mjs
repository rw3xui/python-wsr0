// Service declaration: one Compute service running the built output.
// dist/start.mjs spawns the Python app; PORT arrives from the platform.
import { compute } from '@prisma/composer-prisma-cloud';
import nodeBuild from '@prisma/composer/node';

export default compute({
  name: 'app',
  deps: {},
  build: nodeBuild({
    module: import.meta.url,
    dir: './dist',
    entry: './start.mjs',
  }),
});
