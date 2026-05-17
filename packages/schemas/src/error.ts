import { z } from 'zod';

export const ErrorDetailSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.unknown().optional(),
});

export const ErrorResponseSchema = z.object({
  error: ErrorDetailSchema,
});

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
