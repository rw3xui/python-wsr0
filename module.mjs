// App root: the entry the Composer commands load. The name decides which
// project on Prisma Cloud this app deploys to.
import { appRoot } from '@prisma/composer';
import appService from './service.mjs';

export default appRoot('python-wsr0', ({ provision }) => {
  provision(appService);
});
