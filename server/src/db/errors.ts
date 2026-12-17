import { DatabaseError } from 'pg';

export const violates = (error: unknown, constraint: string): boolean =>
  error instanceof DatabaseError
    ? error.code === '23505' && error.constraint === constraint
    : error instanceof Error && error.cause !== undefined && violates(error.cause, constraint);
