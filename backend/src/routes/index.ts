import { Router, type Request, type Response } from 'express';
import { buildSuccessResponse } from '../types/api.types.js';

export const apiRouter = Router();

apiRouter.get('/health', (_request: Request, response: Response): void => {
  response.status(200).json(buildSuccessResponse('OK', { status: 'healthy' }));
});
