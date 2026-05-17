import { Router, type Router as ExpressRouter } from 'express';
import { PrismaClient, Prisma } from '@prisma/client';
import { getDashboardSummary } from '../services/dashboard.service.js';

export function createDashboardRouter(db: PrismaClient | Prisma.TransactionClient): ExpressRouter {
  const router = Router();

  router.get('/summary', async (_req, res, next) => {
    try {
      const summary = await getDashboardSummary(db);
      res.json(summary);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
