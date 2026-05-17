import { PrismaClient } from '@prisma/client';
import { softDeleteMiddleware } from './softDelete.js';

function createPrismaClient() {
  const client = new PrismaClient({
    log: process.env['NODE_ENV'] === 'development' ? ['warn', 'error'] : ['error'],
  });
  client.$use(softDeleteMiddleware());
  return client;
}

export const prisma = createPrismaClient();
export { createPrismaClient };
