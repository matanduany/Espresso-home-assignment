import Papa from 'papaparse';
import { CsvRowSchema, CsvRow, CsvRowError } from '@espresso/schemas';

export interface ParseResult {
  rows: CsvRow[];
  errors: CsvRowError[];
}

export function parseIssueCsv(buffer: Buffer): ParseResult {
  // Strip BOM if present
  let content = buffer.toString('utf-8');
  if (content.charCodeAt(0) === 0xfeff) {
    content = content.slice(1);
  }

  const { data } = Papa.parse<Record<string, string>>(content, {
    header: true,
    skipEmptyLines: true,
  });

  const rows: CsvRow[] = [];
  const errors: CsvRowError[] = [];

  data.forEach((raw, index) => {
    const rowNumber = index + 2; // 1-indexed, account for header row
    const result = CsvRowSchema.safeParse(raw);
    if (result.success) {
      rows.push(result.data);
    } else {
      const firstIssue = result.error.issues[0];
      errors.push({
        row: rowNumber,
        field: firstIssue?.path.join('.'),
        message: firstIssue?.message ?? 'Invalid row',
      });
    }
  });

  return { rows, errors };
}
