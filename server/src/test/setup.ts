import { PrismaClient } from '@prisma/client';
import { softDeleteMiddleware } from '../db/softDelete.js';

const dbUrl = process.env['TEST_DATABASE_URL'] ?? process.env['DATABASE_URL'];
export const testPrisma = new PrismaClient(
  dbUrl ? { datasources: { db: { url: dbUrl } } } : undefined,
);

testPrisma.$use(softDeleteMiddleware());
