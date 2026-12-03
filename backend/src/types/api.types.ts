import { z } from 'zod';

export const userIdSchema = z.string().uuid('ID pengguna tidak valid').brand<'UserId'>();
export type UserId = z.infer<typeof userIdSchema>;

export const sessionIdSchema = z.string().uuid('ID sesi tidak valid').brand<'SessionId'>();
export type SessionId = z.infer<typeof sessionIdSchema>;

export const messageIdSchema = z.string().uuid('ID pesan tidak valid').brand<'MessageId'>();
export type MessageId = z.infer<typeof messageIdSchema>;

export const userRoleSchema = z.enum(['user', 'admin']);
export type UserRole = z.infer<typeof userRoleSchema>;

export interface UserProfileDto {
  readonly id: UserId;
  readonly full_name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly disclaimer_accepted_at: string | null;
  readonly created_at: string;
}

export interface ApiFieldError {
  readonly field: string;
  readonly message: string;
}

export interface ApiSuccessResponse<TData> {
  readonly success: true;
  readonly message: string;
  readonly data: TData;
}

export interface ApiErrorResponse {
  readonly success: false;
  readonly message: string;
  readonly errors?: readonly ApiFieldError[];
}

export function buildSuccessResponse<TData>(
  message: string,
  responseData: TData,
): ApiSuccessResponse<TData> {
  return {
    success: true,
    message,
    data: responseData,
  };
}
