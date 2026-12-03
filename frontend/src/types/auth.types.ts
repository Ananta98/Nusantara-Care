import { z } from 'zod';

export const userIdSchema = z.string().uuid('ID pengguna tidak valid').brand<'UserId'>();
export type UserId = z.infer<typeof userIdSchema>;

export const userRoleSchema = z.enum(['user', 'admin']);
export type UserRole = z.infer<typeof userRoleSchema>;

export const authUserSchema = z.object({
  id: userIdSchema,
  full_name: z.string(),
  email: z.string().email(),
  role: userRoleSchema,
  disclaimer_accepted_at: z.string().nullable(),
  created_at: z.string(),
});
export type AuthUser = z.infer<typeof authUserSchema>;

export type AuthState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'authenticated'; readonly user: AuthUser }
  | { readonly kind: 'unauthenticated' };

export const apiFieldErrorSchema = z.object({
  field: z.string(),
  message: z.string(),
});
export type ApiFieldError = z.infer<typeof apiFieldErrorSchema>;

export const apiErrorPayloadSchema = z.object({
  success: z.literal(false),
  message: z.string(),
  errors: z.array(apiFieldErrorSchema).optional(),
});
export type ApiErrorPayload = z.infer<typeof apiErrorPayloadSchema>;

export interface ApiSuccessPayload<TData> {
  readonly success: true;
  readonly message: string;
  readonly data: TData;
}
