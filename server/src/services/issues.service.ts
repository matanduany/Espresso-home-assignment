import { PrismaClient, Prisma } from '@prisma/client';
import { CreateIssue, UpdateIssue, ListIssuesQuery } from '@espresso/schemas';
import { buildPaginationMeta } from '../lib/pagination.js';

type Db = PrismaClient | Prisma.TransactionClient;

export async function listIssues(db: Db, query: ListIssuesQuery) {
  const { page, pageSize, q, status, severity, sortBy = 'createdAt', sortDir = 'desc' } = query;
  const skip = (page - 1) * pageSize;

  const where: Prisma.IssueWhereInput = {};
  if (status) where.status = status;
  if (severity) where.severity = severity;
  if (q) where.title = { contains: q, mode: 'insensitive' };

  const orderBy: Prisma.IssueOrderByWithRelationInput[] = [
    { [sortBy]: sortDir },
    { id: 'desc' },
  ];

  const [data, total] = await Promise.all([
    db.issue.findMany({
      where,
      orderBy,
      skip,
      take: pageSize,
    }),
    db.issue.count({ where }),
  ]);

  return { data, pagination: buildPaginationMeta(total, page, pageSize) };
}

export async function getIssue(db: Db, id: string) {
  return db.issue.findUniqueOrThrow({ where: { id } });
}

export async function createIssue(db: Db, data: CreateIssue) {
  return db.issue.create({ data: { ...data, site: data.site ?? null } });
}

export async function updateIssue(db: Db, id: string, data: UpdateIssue) {
  return db.issue.update({
    where: { id },
    data: {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.severity !== undefined ? { severity: data.severity } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(data.site !== undefined ? { site: data.site } : {}),
    },
  });
}

export async function deleteIssue(db: Db, id: string) {
  // soft-delete middleware intercepts this and sets deletedAt
  await db.issue.delete({ where: { id } });
}

export async function restoreIssue(db: Db, id: string) {
  // Bypass soft-delete filter to find the deleted row
  // __includeDeleted at the args level is the escape hatch checked by softDeleteMiddleware
  const issue = await (db.issue.findUnique as Function)({
    where: { id },
    __includeDeleted: true,
  });

  if (!issue || issue.deletedAt === null) {
    return null;
  }

  return (db.issue.update as Function)({
    where: { id },
    data: { deletedAt: null },
    __includeDeleted: true,
  });
}
