import { Prisma } from '@prisma/client';

const SOFT_DELETE_MODELS = new Set(['Issue']);

const READ_OPS = new Set([
  'findMany',
  'findFirst',
  'findFirstOrThrow',
  'findUnique',
  'findUniqueOrThrow',
  'count',
  'aggregate',
  'groupBy',
]);

export function softDeleteMiddleware(): Prisma.Middleware {
  return async (params, next) => {
    if (!params.model || !SOFT_DELETE_MODELS.has(params.model)) {
      return next(params);
    }

    // Escape hatch: pass __includeDeleted: true in args to bypass the filter
    if (params.args?.__includeDeleted === true) {
      const { __includeDeleted: _, ...rest } = params.args as Record<string, unknown>;
      params.args = rest;
      return next(params);
    }

    if (READ_OPS.has(params.action)) {
      params.args = params.args ?? {};
      params.args.where = { ...params.args.where, deletedAt: null };
      return next(params);
    }

    if (params.action === 'delete') {
      params.action = 'update';
      params.args = { ...params.args, data: { deletedAt: new Date() } };
      return next(params);
    }

    if (params.action === 'deleteMany') {
      params.action = 'updateMany';
      params.args = { ...params.args, data: { deletedAt: new Date() } };
      return next(params);
    }

    return next(params);
  };
}
