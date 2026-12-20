import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.url(),
  AUTH_SECRET: z.string().min(32),
  AUTH_URL: z.url(),
  CORS_ORIGINS: z
    .string()
    .default('')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  S3_ENDPOINT: z.url(),
  S3_REGION: z.string().min(1),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY: z.string().min(1),
  S3_SECRET_KEY: z.string().min(1),
  GOOGLE_PLACES_KEY: z
    .string()
    .optional()
    .transform((value) => value || undefined),
  FX_URL: z.url().default('https://open.er-api.com/v6/latest'),
  NOMINATIM_URL: z.url().default('https://nominatim.openstreetmap.org'),
  OSM_EXTRACT_URL: z.url().default('https://download.geofabrik.de/asia/cambodia-latest.osm.pbf'),
  OSM_COUNTRY: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .default('KH'),
  TOMTOM_KEY: z
    .string()
    .optional()
    .transform((value) => value || undefined),
  PLACES_PROVIDER: z.enum(['google', 'tomtom']).default('google'),
  PLACES_ADD_DAILY: z.coerce.number().int().min(0).default(10),
  PLACES_SEARCH_DAILY: z.coerce.number().int().min(0).default(300),
  PLACES_DETAILS_DAILY: z.coerce.number().int().min(0).default(150),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

export type Env = z.infer<typeof schema>;

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const fields = parsed.error.issues.map((issue) => issue.path.join('.')).join(', ');
  throw new Error(`Invalid server environment: ${fields}. Copy .env.example to .env and fill it in.`);
}

export const env: Env = parsed.data;
