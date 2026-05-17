import { PrismaClient, Prisma } from '@prisma/client';
import { CsvImportResult } from '@espresso/schemas';
import { parseIssueCsv } from '../lib/csvParser.js';

type Db = PrismaClient | Prisma.TransactionClient;
const BATCH_SIZE = 500;

export async function importCsv(db: Db, buffer: Buffer): Promise<CsvImportResult> {
  const { rows, errors } = parseIssueCsv(buffer);

  let inserted = 0;

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const result = await db.issue.createMany({
      data: batch.map(({ createdAt, site, ...rest }) => ({
        ...rest,
        site: site ?? null,
        ...(createdAt ? { createdAt } : {}),
      })),
      skipDuplicates: false,
    });
    inserted += result.count;
  }

  return { inserted, skipped: 0, errors };
}
