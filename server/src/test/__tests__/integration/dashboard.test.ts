import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import { createApp } from '../../../app.js';
import { withTransaction } from '../../helpers/withTransaction.js';
import { makeIssue } from '../../factories/issue.factory.js';

describe('Dashboard', () => {
  it('GET /dashboard/summary returns counts by status and severity', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);

      const toData = (i: ReturnType<typeof makeIssue>) => ({ ...i, site: i.site ?? null });
      await db.issue.createMany({
        data: [
          toData(makeIssue({ status: 'open', severity: 'critical' })),
          toData(makeIssue({ status: 'open', severity: 'major' })),
          toData(makeIssue({ status: 'resolved', severity: 'minor' })),
        ],
      });

      const res = await supertest(app).get('/api/v1/dashboard/summary');
      expect(res.status).toBe(200);
      expect(res.body.byStatus.open).toBeGreaterThanOrEqual(2);
      expect(res.body.byStatus.resolved).toBeGreaterThanOrEqual(1);
      expect(res.body.bySeverity.critical).toBeGreaterThanOrEqual(1);
      expect(typeof res.body.bySeverity.minor).toBe('number');
    }));
});
