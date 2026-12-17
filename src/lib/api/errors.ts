import { AppError, type AppErrorCode } from '@/lib/app-error';

const codes: Record<number, AppErrorCode> = {
  400: 'validation',
  401: 'auth',
  403: 'forbidden',
  404: 'not-found',
  409: 'conflict',
  413: 'validation',
  415: 'validation',
  422: 'validation',
  429: 'auth',
};

export const failure = (status: number | undefined, message: string | undefined) =>
  new AppError(status ? (codes[status] ?? 'unknown') : 'network', message || 'Something went wrong.');

export const offline = () => new AppError('network', "Can't reach the server. Check your connection.");
