import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../utils/appError.js';
import { getEnv } from './env.js';

export function createAnonSupabaseClient(): SupabaseClient {
  const backendEnv = getEnv();

  return createClient(backendEnv.SUPABASE_URL, backendEnv.SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export function createUserSupabaseClient(accessToken: string): SupabaseClient {
  const backendEnv = getEnv();

  return createClient(backendEnv.SUPABASE_URL, backendEnv.SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

/**
 * Digunakan khusus untuk operasi admin autentikasi (membuat user langsung aktif
 * tanpa mengirim email verifikasi). Dilarang digunakan untuk query tabel DB
 * agar Row Level Security (RLS) tetap ditegakkan via createUserSupabaseClient.
 */
export function createAdminSupabaseClient(): SupabaseClient {
  const backendEnv = getEnv();

  if (backendEnv.SUPABASE_SECRET_KEY === undefined) {
    throw new AppError({
      statusCode: 500,
      message: 'Konfigurasi SUPABASE_SECRET_KEY belum tersedia di server',
    });
  }

  return createClient(backendEnv.SUPABASE_URL, backendEnv.SUPABASE_SECRET_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
