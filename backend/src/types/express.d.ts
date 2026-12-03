import type { UserProfileDto } from './api.types.js';

declare global {
  namespace Express {
    interface Request {
      user?: UserProfileDto;
      accessToken?: string;
    }
  }
}
