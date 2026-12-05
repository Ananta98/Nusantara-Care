import { createApp } from '../dist/app.js';
import { getEnv } from '../dist/config/env.js';

const backendEnv = getEnv();
const app = createApp({ corsOrigin: backendEnv.CORS_ORIGIN });

export default app;
