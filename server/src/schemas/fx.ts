import { z } from 'zod';

const code = z.string().regex(/^[A-Z]{3}$/);

export const fxQuery = z.object({ base: code, quote: code }).strict();

export type FxQuery = z.infer<typeof fxQuery>;
