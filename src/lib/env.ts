import { z } from 'zod';

const envSchema = z.object({
  supabaseUrl: z.url(),
  supabaseAnonKey: z.string().min(1),
});

export type Env = z.infer<typeof envSchema>;

type EnvSource = Record<string, string | undefined>;

export function parseEnv(source: EnvSource): Env {
  const result = envSchema.safeParse({
    supabaseUrl: source.EXPO_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: source.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  });
  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new Error(
      `Invalid environment configuration: ${fields}. Copy .env.example to .env.local and fill it in.`,
    );
  }
  return result.data;
}

let cached: Env | undefined;

export function env(): Env {
  cached ??= parseEnv({
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  });
  return cached;
}
