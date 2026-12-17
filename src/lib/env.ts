import { z } from 'zod';

const envSchema = z.object({
  apiUrl: z.url(),
});

export type Env = z.infer<typeof envSchema>;

type EnvSource = Record<string, string | undefined>;

export function parseEnv(source: EnvSource): Env {
  const result = envSchema.safeParse({ apiUrl: source.EXPO_PUBLIC_API_URL });
  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new Error(
      `Invalid environment configuration: ${fields}. Copy .env.example to .env.local and fill it in.`,
    );
  }
  return result.data;
}

export const hasApi = () => Boolean(process.env.EXPO_PUBLIC_API_URL);

let cached: Env | undefined;

export function env(): Env {
  cached ??= parseEnv({ EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL });
  return cached;
}
