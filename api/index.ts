import { createApp } from '../backend/dist/app.js';
import { getEnv } from '../backend/dist/config/env.js';

const backendEnv = getEnv();
const app = createApp({ corsOrigin: backendEnv.CORS_ORIGIN });

export default app;
