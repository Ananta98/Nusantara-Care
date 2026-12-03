import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  CORS_ORIGIN: z.string().trim().min(1).default('http://localhost:5173'),
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  SUPABASE_URL: z.string().trim().url('SUPABASE_URL harus berupa URL valid'),
  SUPABASE_ANON_KEY: z.string().trim().min(1, 'SUPABASE_ANON_KEY wajib diisi'),
  GEMINI_API_KEY: z.string().trim().min(1, 'GEMINI_API_KEY wajib diisi'),
  GEMINI_MODEL: z.string().trim().min(1).default('gemini-2.5-flash'),
});

export type BackendEnv = z.infer<typeof envSchema>;

let cachedEnv: BackendEnv | null = null;

export function parseEnv(rawEnv: NodeJS.ProcessEnv): BackendEnv {
  const parsedEnv = envSchema.safeParse(rawEnv);

  if (!parsedEnv.success) {
    const formattedIssues = parsedEnv.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Konfigurasi environment tidak valid: ${formattedIssues}`);
  }

  return parsedEnv.data;
}

export function getEnv(): BackendEnv {
  if (cachedEnv === null) {
    cachedEnv = parseEnv(process.env);
  }
  return cachedEnv;
}

export function resetCachedEnvForTests(): void {
  cachedEnv = null;
}
