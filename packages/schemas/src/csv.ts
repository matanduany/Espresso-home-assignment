import { z } from 'zod';
import { SEVERITY, STATUS } from './enums.js';

export const CsvRowSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1),
  site: z.string().max(50).optional(),
  severity: z.enum(SEVERITY),
  status: z.enum(STATUS).default('open'),
  createdAt: z.coerce.date().optional(),
});

export type CsvRow = z.infer<typeof CsvRowSchema>;

export const CsvRowErrorSchema = z.object({
  row: z.number().int(),
  field: z.string().optional(),
  message: z.string(),
});

export type CsvRowError = z.infer<typeof CsvRowErrorSchema>;

export const CsvImportResultSchema = z.object({
  inserted: z.number().int(),
  skipped: z.number().int(),
  errors: z.array(CsvRowErrorSchema),
});

export type CsvImportResult = z.infer<typeof CsvImportResultSchema>;
