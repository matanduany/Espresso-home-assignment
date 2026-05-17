import { z } from 'zod';
import { SEVERITY, STATUS } from './enums.js';

export const IssueSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  site: z.string().nullable(),
  severity: z.enum(SEVERITY),
  status: z.enum(STATUS),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  deletedAt: z.string().datetime().nullable(),
});

export type Issue = z.infer<typeof IssueSchema>;

export const CreateIssueSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or fewer'),
  description: z.string().min(1, 'Description is required'),
  site: z.string().max(50).optional(),
  severity: z.enum(SEVERITY).default('minor'),
  status: z.enum(STATUS).default('open'),
});

export type CreateIssue = z.infer<typeof CreateIssueSchema>;

export const UpdateIssueSchema = CreateIssueSchema.partial().refine(
  (obj) => Object.keys(obj).length > 0,
  { message: 'At least one field is required' },
);

export type UpdateIssue = z.infer<typeof UpdateIssueSchema>;

export const IssueIdParamSchema = z.object({
  id: z.string().uuid('Invalid issue ID'),
});
