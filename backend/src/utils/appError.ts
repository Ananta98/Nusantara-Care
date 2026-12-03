import type { ApiFieldError } from '../types/api.types.js';

export class AppError extends Error {
  readonly statusCode: number;
  readonly fieldErrors: readonly ApiFieldError[] | undefined;

  constructor(params: {
    readonly statusCode: number;
    readonly message: string;
    readonly fieldErrors?: readonly ApiFieldError[];
  }) {
    super(params.message);
    this.name = 'AppError';
    this.statusCode = params.statusCode;
    this.fieldErrors = params.fieldErrors;
  }
}
