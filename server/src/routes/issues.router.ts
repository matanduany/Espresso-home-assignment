import { Router, type Router as ExpressRouter } from 'express';
import { PrismaClient, Prisma } from '@prisma/client';
import multer from 'multer';
import {
  CreateIssueSchema,
  UpdateIssueSchema,
  IssueIdParamSchema,
  ListIssuesQuerySchema,
} from '@espresso/schemas';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import {
  listIssues,
  getIssue,
  createIssue,
  updateIssue,
  deleteIssue,
  restoreIssue,
} from '../services/issues.service.js';
import { importCsv } from '../services/csv.service.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

export function createIssuesRouter(db: PrismaClient | Prisma.TransactionClient): ExpressRouter {
  const router = Router();

  // POST /issues/import — must be declared before /:id routes
  router.post(
    '/import',
    (req, res, next) => {
      upload.single('file')(req, res, (err) => {
        if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
          res.status(413).json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'File exceeds 5 MB limit' } });
          return;
        }
        next(err);
      });
    },
    async (req, res, next) => {
      try {
        if (!req.file) {
          res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'No file uploaded' } });
          return;
        }
        const result = await importCsv(db, req.file.buffer);
        res.status(200).json(result);
      } catch (err) {
        next(err);
      }
    },
  );

  // GET /issues
  router.get('/', validateQuery(ListIssuesQuerySchema), async (req, res, next) => {
    try {
      const query = req.validatedQuery as ReturnType<typeof ListIssuesQuerySchema.parse>;
      const result = await listIssues(db, query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // POST /issues
  router.post('/', validateBody(CreateIssueSchema), async (req, res, next) => {
    try {
      const data = req.validatedBody as ReturnType<typeof CreateIssueSchema.parse>;
      const issue = await createIssue(db, data);
      res.status(201).json(issue);
    } catch (err) {
      next(err);
    }
  });

  // GET /issues/:id
  router.get('/:id', validateParams(IssueIdParamSchema), async (req, res, next) => {
    try {
      const { id } = req.validatedParams as { id: string };
      const issue = await getIssue(db, id);
      res.json(issue);
    } catch (err) {
      next(err);
    }
  });

  // PATCH /issues/:id
  router.patch(
    '/:id',
    validateParams(IssueIdParamSchema),
    validateBody(UpdateIssueSchema),
    async (req, res, next) => {
      try {
        const { id } = req.validatedParams as { id: string };
        const data = req.validatedBody as ReturnType<typeof UpdateIssueSchema.parse>;
        const issue = await updateIssue(db, id, data);
        res.json(issue);
      } catch (err) {
        next(err);
      }
    },
  );

  // DELETE /issues/:id
  router.delete('/:id', validateParams(IssueIdParamSchema), async (req, res, next) => {
    try {
      const { id } = req.validatedParams as { id: string };
      await deleteIssue(db, id);
      res.sendStatus(204);
    } catch (err) {
      next(err);
    }
  });

  // POST /issues/:id/restore
  router.post('/:id/restore', validateParams(IssueIdParamSchema), async (req, res, next) => {
    try {
      const { id } = req.validatedParams as { id: string };
      const issue = await restoreIssue(db, id);
      if (!issue) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Issue not found or not deleted' } });
        return;
      }
      res.json(issue);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
