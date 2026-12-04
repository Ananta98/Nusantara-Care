import { z } from 'zod';

const rawEnvSchema = z
  .object({
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    CORS_ORIGIN: z.string().trim().min(1).default('http://localhost:5173'),
    COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
    SUPABASE_URL: z.string().trim().url('SUPABASE_URL harus berupa URL valid'),
    SUPABASE_ANON_KEY: z.string().trim().min(1).optional(),
    SUPABASE_PUBLISHABLE_KEY: z.string().trim().min(1).optional(),
    SUPABASE_SECRET_KEY: z.string().trim().min(1).optional(),
    SUPABASE_SERVICE_ROLE_KEY: z.string().trim().min(1).optional(),
    GEMINI_API_KEY: z.string().trim().min(1, 'GEMINI_API_KEY wajib diisi'),
    GEMINI_MODEL: z.string().trim().min(1).default('gemini-2.5-flash'),
  })
  .superRefine((envValue, refinementContext) => {
    if (
      envValue.SUPABASE_ANON_KEY === undefined &&
      envValue.SUPABASE_PUBLISHABLE_KEY === undefined
    ) {
      refinementContext.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['SUPABASE_ANON_KEY'],
        message: 'SUPABASE_ANON_KEY atau SUPABASE_PUBLISHABLE_KEY wajib diisi',
      });
    }
  });

export interface BackendEnv {
  readonly PORT: number;
  readonly NODE_ENV: 'development' | 'test' | 'production';
  readonly CORS_ORIGIN: string;
  readonly COOKIE_SAME_SITE: 'lax' | 'strict' | 'none';
  readonly SUPABASE_URL: string;
  readonly SUPABASE_ANON_KEY: string;
  readonly SUPABASE_SECRET_KEY: string | undefined;
  readonly GEMINI_API_KEY: string;
  readonly GEMINI_MODEL: string;
}

let cachedEnv: BackendEnv | null = null;

export function parseEnv(rawEnv: NodeJS.ProcessEnv): BackendEnv {
  const parsedEnv = rawEnvSchema.safeParse(rawEnv);

  if (!parsedEnv.success) {
    const formattedIssues = parsedEnv.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Konfigurasi environment tidak valid: ${formattedIssues}`);
  }

  const resolvedSupabaseKey =
    parsedEnv.data.SUPABASE_ANON_KEY ?? parsedEnv.data.SUPABASE_PUBLISHABLE_KEY ?? '';
  const resolvedSecretKey =
    parsedEnv.data.SUPABASE_SECRET_KEY ?? parsedEnv.data.SUPABASE_SERVICE_ROLE_KEY;

  return {
    PORT: parsedEnv.data.PORT,
    NODE_ENV: parsedEnv.data.NODE_ENV,
    CORS_ORIGIN: parsedEnv.data.CORS_ORIGIN,
    COOKIE_SAME_SITE: parsedEnv.data.COOKIE_SAME_SITE,
    SUPABASE_URL: parsedEnv.data.SUPABASE_URL,
    SUPABASE_ANON_KEY: resolvedSupabaseKey,
    SUPABASE_SECRET_KEY: resolvedSecretKey,
    GEMINI_API_KEY: parsedEnv.data.GEMINI_API_KEY,
    GEMINI_MODEL: parsedEnv.data.GEMINI_MODEL,
  };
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
