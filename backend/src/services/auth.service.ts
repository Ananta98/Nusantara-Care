import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import {
  createAdminSupabaseClient,
  createAnonSupabaseClient,
  createUserSupabaseClient,
} from '../config/supabase.js';
import {
  userIdSchema,
  userRoleSchema,
  type UserProfileDto,
} from '../types/api.types.js';
import { AppError } from '../utils/appError.js';
import { logger } from '../utils/logger.js';
import type { LoginBody, RegisterBody } from '../validators/auth.validator.js';

const PROFILE_SELECT_COLUMNS = 'id, full_name, email, role, disclaimer_accepted_at, created_at';

const profileRowSchema = z.object({
  id: userIdSchema,
  full_name: z.string(),
  email: z.string().email(),
  role: userRoleSchema,
  disclaimer_accepted_at: z.string().nullable(),
  created_at: z.string(),
});

export interface AuthTokens {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export interface AuthSessionResult {
  readonly user: UserProfileDto;
  readonly tokens: AuthTokens;
}

export interface ResolvedAuthSession {
  readonly user: UserProfileDto;
  readonly accessToken: string;
  readonly refreshedTokens: AuthTokens | null;
}

export interface AuthServiceDependencies {
  readonly createAnonClient: () => SupabaseClient;
  readonly createUserClient: (accessToken: string) => SupabaseClient;
  readonly createAdminClient: () => SupabaseClient;
}

const defaultDependencies: AuthServiceDependencies = {
  createAnonClient: createAnonSupabaseClient,
  createUserClient: createUserSupabaseClient,
  createAdminClient: createAdminSupabaseClient,
};

function parseProfileRow(rawProfileRow: unknown): UserProfileDto {
  const parsedProfile = profileRowSchema.safeParse(rawProfileRow);
  if (!parsedProfile.success) {
    logger.error('Format data profil dari database tidak sesuai', {
      issueCount: parsedProfile.error.issues.length,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat membaca profil pengguna',
    });
  }
  return parsedProfile.data;
}

function isDuplicateEmailAuthError(errorMessage: string, errorCode?: string): boolean {
  const normalizedMessage = errorMessage.toLowerCase();
  return (
    errorCode === 'user_already_exists' ||
    errorCode === 'email_exists' ||
    normalizedMessage.includes('already registered') ||
    normalizedMessage.includes('already been registered') ||
    normalizedMessage.includes('already exists')
  );
}

function isInvalidCredentialsAuthError(errorMessage: string, errorCode?: string): boolean {
  const normalizedMessage = errorMessage.toLowerCase();
  return (
    errorCode === 'invalid_credentials' ||
    normalizedMessage.includes('invalid login credentials')
  );
}

const userMetadataNameSchema = z.object({
  full_name: z.string(),
});

function resolveFallbackFullName(metadata: unknown, email: string): string {
  const parsedMetadata = userMetadataNameSchema.safeParse(metadata);
  if (parsedMetadata.success && parsedMetadata.data.full_name.trim().length >= 2) {
    return parsedMetadata.data.full_name.trim();
  }
  const emailPrefix = email.split('@')[0]?.trim() ?? '';
  return emailPrefix.length >= 2 ? emailPrefix : 'Pengguna Nusantara Care';
}

async function fetchUserProfileById(params: {
  readonly userClient: SupabaseClient;
  readonly userId: string;
}): Promise<UserProfileDto | null> {
  const { data: profileRow, error: profileError } = await params.userClient
    .from('profiles')
    .select(PROFILE_SELECT_COLUMNS)
    .eq('id', params.userId)
    .maybeSingle();

  if (profileError !== null) {
    logger.error('Gagal mengambil profil pengguna dari database', {
      userId: params.userId,
      dbErrorCode: profileError.code,
      dbErrorMessage: profileError.message,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Terjadi kesalahan saat memuat profil pengguna',
    });
  }

  if (profileRow === null) {
    return null;
  }

  return parseProfileRow(profileRow);
}

async function ensureUserProfile(params: {
  readonly userClient: SupabaseClient;
  readonly userId: string;
  readonly fullName: string;
  readonly email: string;
}): Promise<UserProfileDto> {
  const { data: insertedRow, error: insertError } = await params.userClient
    .from('profiles')
    .insert({
      id: params.userId,
      full_name: params.fullName,
      email: params.email,
      role: 'user',
    })
    .select(PROFILE_SELECT_COLUMNS)
    .single();

  if (insertError === null) {
    return parseProfileRow(insertedRow);
  }

  if (insertError.code === '23505') {
    const existingProfile = await fetchUserProfileById({
      userClient: params.userClient,
      userId: params.userId,
    });
    if (existingProfile !== null) {
      return existingProfile;
    }
  }

  logger.error('Gagal menyimpan profil pengguna baru', {
    userId: params.userId,
    dbErrorCode: insertError.code,
    dbErrorMessage: insertError.message,
  });
  throw new AppError({
    statusCode: 500,
    message: 'Terjadi kesalahan saat membuat profil pengguna',
  });
}

export async function registerUser(
  registerInput: RegisterBody,
  dependencies: AuthServiceDependencies = defaultDependencies,
): Promise<AuthSessionResult> {
  const adminClient = dependencies.createAdminClient();
  const anonClient = dependencies.createAnonClient();

  const { data: createdUserData, error: createUserError } = await adminClient.auth.admin.createUser(
    {
      email: registerInput.email,
      password: registerInput.password,
      email_confirm: true,
      user_metadata: {
        full_name: registerInput.full_name,
      },
    },
  );

  if (createUserError !== null) {
    if (isDuplicateEmailAuthError(createUserError.message, createUserError.code)) {
      throw new AppError({
        statusCode: 409,
        message: 'Email sudah terdaftar',
      });
    }

    if (createUserError.code === 'email_address_invalid') {
      throw new AppError({
        statusCode: 400,
        message: 'Format email tidak valid atau tidak didukung',
      });
    }

    logger.error('Gagal mendaftarkan pengguna di Supabase Auth', {
      authErrorCode: createUserError.code ?? 'unknown',
      authErrorMessage: createUserError.message,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Gagal mendaftarkan akun. Silakan coba lagi.',
    });
  }

  const createdAuthUser = createdUserData.user;
  if (createdAuthUser === null) {
    logger.error('Supabase admin.createUser tidak mengembalikan data pengguna');
    throw new AppError({
      statusCode: 500,
      message: 'Gagal mendaftarkan akun. Silakan coba lagi.',
    });
  }

  const { data: signInData, error: signInError } = await anonClient.auth.signInWithPassword({
    email: registerInput.email,
    password: registerInput.password,
  });

  const createdSession = signInData.session;
  if (signInError !== null || createdSession === null) {
    logger.error('Gagal membuat sesi login setelah registrasi', {
      authErrorCode: signInError?.code ?? 'unknown',
      authErrorMessage: signInError?.message ?? 'session null',
    });
    throw new AppError({
      statusCode: 500,
      message: 'Akun berhasil dibuat, tetapi gagal memulai sesi. Silakan login.',
    });
  }

  const userClient = dependencies.createUserClient(createdSession.access_token);
  const createdProfile = await ensureUserProfile({
    userClient,
    userId: createdAuthUser.id,
    fullName: registerInput.full_name,
    email: createdAuthUser.email ?? registerInput.email,
  });

  return {
    user: createdProfile,
    tokens: {
      accessToken: createdSession.access_token,
      refreshToken: createdSession.refresh_token,
    },
  };
}

export async function loginUser(
  loginInput: LoginBody,
  dependencies: AuthServiceDependencies = defaultDependencies,
): Promise<AuthSessionResult> {
  const anonClient = dependencies.createAnonClient();

  const { data: signInData, error: signInError } = await anonClient.auth.signInWithPassword({
    email: loginInput.email,
    password: loginInput.password,
  });

  if (signInError !== null) {
    if (isInvalidCredentialsAuthError(signInError.message, signInError.code)) {
      throw new AppError({
        statusCode: 401,
        message: 'Email atau password salah',
      });
    }

    logger.error('Gagal login ke Supabase Auth', {
      authErrorCode: signInError.code ?? 'unknown',
      authErrorMessage: signInError.message,
    });
    throw new AppError({
      statusCode: 500,
      message: 'Gagal memproses login. Silakan coba lagi.',
    });
  }

  const authenticatedAuthUser = signInData.user;
  const activeSession = signInData.session;

  if (authenticatedAuthUser === null || activeSession === null) {
    throw new AppError({
      statusCode: 401,
      message: 'Email atau password salah',
    });
  }

  const userClient = dependencies.createUserClient(activeSession.access_token);
  const existingProfile = await fetchUserProfileById({
    userClient,
    userId: authenticatedAuthUser.id,
  });

  const userProfile =
    existingProfile ??
    (await ensureUserProfile({
      userClient,
      userId: authenticatedAuthUser.id,
      fullName: resolveFallbackFullName(
        authenticatedAuthUser.user_metadata,
        authenticatedAuthUser.email ?? loginInput.email,
      ),
      email: authenticatedAuthUser.email ?? loginInput.email,
    }));

  return {
    user: userProfile,
    tokens: {
      accessToken: activeSession.access_token,
      refreshToken: activeSession.refresh_token,
    },
  };
}

export async function resolveAuthenticatedSession(
  cookieTokens: {
    readonly accessToken: string | undefined;
    readonly refreshToken: string | undefined;
  },
  dependencies: AuthServiceDependencies = defaultDependencies,
): Promise<ResolvedAuthSession> {
  const { accessToken, refreshToken } = cookieTokens;

  if (accessToken === undefined && refreshToken === undefined) {
    throw new AppError({
      statusCode: 401,
      message: 'Sesi tidak valid, silakan login kembali',
    });
  }

  const anonClient = dependencies.createAnonClient();

  if (accessToken !== undefined) {
    const { data: userData, error: getUserError } = await anonClient.auth.getUser(accessToken);

    if (getUserError === null && userData.user !== null) {
      const userClient = dependencies.createUserClient(accessToken);
      const userProfile = await fetchUserProfileById({
        userClient,
        userId: userData.user.id,
      });

      if (userProfile === null) {
        throw new AppError({
          statusCode: 401,
          message: 'Sesi tidak valid, silakan login kembali',
        });
      }

      return {
        user: userProfile,
        accessToken,
        refreshedTokens: null,
      };
    }
  }

  if (refreshToken !== undefined) {
    const { data: refreshData, error: refreshError } = await anonClient.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (
      refreshError === null &&
      refreshData.session !== null &&
      refreshData.user !== null
    ) {
      const refreshedAccessToken = refreshData.session.access_token;
      const refreshedRefreshToken = refreshData.session.refresh_token;
      const userClient = dependencies.createUserClient(refreshedAccessToken);
      const userProfile = await fetchUserProfileById({
        userClient,
        userId: refreshData.user.id,
      });

      if (userProfile === null) {
        throw new AppError({
          statusCode: 401,
          message: 'Sesi tidak valid, silakan login kembali',
        });
      }

      return {
        user: userProfile,
        accessToken: refreshedAccessToken,
        refreshedTokens: {
          accessToken: refreshedAccessToken,
          refreshToken: refreshedRefreshToken,
        },
      };
    }
  }

  throw new AppError({
    statusCode: 401,
    message: 'Sesi tidak valid, silakan login kembali',
  });
}

export async function logoutUser(
  accessToken: string | undefined,
  dependencies: AuthServiceDependencies = defaultDependencies,
): Promise<void> {
  if (accessToken === undefined) {
    return;
  }

  const userClient = dependencies.createUserClient(accessToken);
  const { error: signOutError } = await userClient.auth.signOut({ scope: 'local' });

  if (signOutError !== null) {
    logger.warn('Gagal mencabut sesi di Supabase Auth saat logout', {
      authErrorMessage: signOutError.message,
    });
  }
}
