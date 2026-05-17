import { Router, type Router as ExpressRouter } from 'express';
import { PrismaClient, Prisma } from '@prisma/client';

export function createHealthRouter(db: PrismaClient | Prisma.TransactionClient): ExpressRouter {
  const router = Router();

  router.get('/', async (_req, res) => {
    try {
      await db.$queryRaw`SELECT 1`;
      res.json({ status: 'ok' });
    } catch {
      res.status(503).json({ status: 'error', detail: 'db unavailable' });
    }
  });

  return router;
}
