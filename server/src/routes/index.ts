import { Express } from 'express';
import { PrismaClient, Prisma } from '@prisma/client';
import { createIssuesRouter } from './issues.router.js';
import { createDashboardRouter } from './dashboard.router.js';
import { createHealthRouter } from './health.router.js';

export function registerRoutes(app: Express, db: PrismaClient | Prisma.TransactionClient) {
  app.use('/api/v1/issues', createIssuesRouter(db));
  app.use('/api/v1/dashboard', createDashboardRouter(db));
  app.use('/healthz', createHealthRouter(db));

  // Test-only route: reset data (only available when NODE_ENV=test)
  if (process.env['NODE_ENV'] === 'test') {
    app.delete('/api/v1/_test/reset', async (_req, res, next) => {
      try {
        await (db as PrismaClient).$executeRaw`TRUNCATE TABLE issues`;
        res.sendStatus(204);
      } catch (err) {
        next(err);
      }
    });
  }
}
