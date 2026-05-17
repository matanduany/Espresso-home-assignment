import express, { type Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { PrismaClient } from '@prisma/client';
import { config } from './config.js';
import { prisma as defaultPrisma } from './db/client.js';
import { registerRoutes } from './routes/index.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp(db: PrismaClient = defaultPrisma): Application {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(
    pinoHttp({
      level: config.LOG_LEVEL,
      ...(config.NODE_ENV === 'development' ? { transport: { target: 'pino-pretty' } } : {}),
    }),
  );
  app.use(express.json());

  registerRoutes(app, db);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
