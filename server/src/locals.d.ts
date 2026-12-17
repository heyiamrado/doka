declare global {
  namespace Express {
    interface Locals {
      userId: string;
      input: { body?: unknown; query?: unknown; params?: unknown };
    }
  }
}

export {};
