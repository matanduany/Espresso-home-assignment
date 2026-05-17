import { z } from 'zod';

export const DashboardSummarySchema = z.object({
  byStatus: z.object({
    open: z.number().int(),
    in_progress: z.number().int(),
    resolved: z.number().int(),
  }),
  bySeverity: z.object({
    minor: z.number().int(),
    major: z.number().int(),
    critical: z.number().int(),
  }),
});

export type DashboardSummary = z.infer<typeof DashboardSummarySchema>;
