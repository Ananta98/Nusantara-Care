import 'dotenv/config';
import { createApp } from './app.js';
import { getEnv } from './config/env.js';
import { logger } from './utils/logger.js';

const backendEnv = getEnv();
const app = createApp({ corsOrigin: backendEnv.CORS_ORIGIN });

app.listen(backendEnv.PORT, () => {
  logger.info('Nusantara Care backend server started', {
    port: backendEnv.PORT,
    environment: backendEnv.NODE_ENV,
  });
});
