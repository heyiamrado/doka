export type AppErrorCode =
  'network' | 'auth' | 'forbidden' | 'validation' | 'conflict' | 'not-found' | 'unknown';

export class AppError extends Error {
  constructor(
    readonly code: AppErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
