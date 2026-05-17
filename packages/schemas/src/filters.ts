import { z } from 'zod';
import { SEVERITY, STATUS } from './enums.js';
import { PaginationQuerySchema } from './pagination.js';

export const SORT_FIELDS = ['createdAt', 'site', 'severity', 'status'] as const;
export const SORT_DIRS = ['asc', 'desc'] as const;

export type SortField = (typeof SORT_FIELDS)[number];
export type SortDir = (typeof SORT_DIRS)[number];

export const ListIssuesQuerySchema = PaginationQuerySchema.extend({
  q: z.string().optional(),
  status: z.enum(STATUS).optional(),
  severity: z.enum(SEVERITY).optional(),
  sortBy: z.enum(SORT_FIELDS).optional().default('createdAt'),
  sortDir: z.enum(SORT_DIRS).optional().default('desc'),
});

export type ListIssuesQuery = z.infer<typeof ListIssuesQuerySchema>;
