import { PrismaClient, Prisma, Status, Severity } from '@prisma/client';
import { DashboardSummary } from '@espresso/schemas';

type Db = PrismaClient | Prisma.TransactionClient;

export async function getDashboardSummary(db: Db): Promise<DashboardSummary> {
  const [statusGroups, severityGroups] = await Promise.all([
    db.issue.groupBy({ by: ['status'], _count: { _all: true } }),
    db.issue.groupBy({ by: ['severity'], _count: { _all: true } }),
  ]);

  const byStatus: DashboardSummary['byStatus'] = {
    open: 0,
    in_progress: 0,
    resolved: 0,
  };

  for (const group of statusGroups) {
    byStatus[group.status as Status] = group._count._all;
  }

  const bySeverity: DashboardSummary['bySeverity'] = {
    minor: 0,
    major: 0,
    critical: 0,
  };

  for (const group of severityGroups) {
    bySeverity[group.severity as Severity] = group._count._all;
  }

  return { byStatus, bySeverity };
}
