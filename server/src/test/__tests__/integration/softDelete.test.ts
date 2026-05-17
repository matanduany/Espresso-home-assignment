import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import { createApp } from '../../../app.js';
import { withTransaction } from '../../helpers/withTransaction.js';
import { makeIssue } from '../../factories/issue.factory.js';

describe('Soft delete', () => {
  it('DELETE /issues/:id returns 204 and hides the row', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const created = await supertest(app).post('/api/v1/issues').send(makeIssue());
      const id = created.body.id;

      const del = await supertest(app).delete(`/api/v1/issues/${id}`);
      expect(del.status).toBe(204);

      const get = await supertest(app).get(`/api/v1/issues/${id}`);
      expect(get.status).toBe(404);

      const list = await supertest(app).get('/api/v1/issues');
      expect(list.body.data.find((i: any) => i.id === id)).toBeUndefined();
    }));

  it('deleted row still has deletedAt set in the DB', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const created = await supertest(app).post('/api/v1/issues').send(makeIssue());
      const id = created.body.id;

      await supertest(app).delete(`/api/v1/issues/${id}`);

      // Query directly, bypassing soft-delete middleware
      const raw = await (db.$queryRaw as Function)`
        SELECT "deletedAt" FROM issues WHERE id = ${id}::uuid
      `;
      expect(raw[0].deletedAt).not.toBeNull();
    }));

  it('soft-deleted rows excluded from dashboard summary', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const created = await supertest(app)
        .post('/api/v1/issues')
        .send(makeIssue({ status: 'open' }));

      const beforeSummary = await supertest(app).get('/api/v1/dashboard/summary');
      const openBefore = beforeSummary.body.byStatus.open;

      await supertest(app).delete(`/api/v1/issues/${created.body.id}`);

      const afterSummary = await supertest(app).get('/api/v1/dashboard/summary');
      expect(afterSummary.body.byStatus.open).toBe(openBefore - 1);
    }));

  it('POST /issues/:id/restore restores a deleted row', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const created = await supertest(app).post('/api/v1/issues').send(makeIssue());
      const id = created.body.id;

      await supertest(app).delete(`/api/v1/issues/${id}`);
      const restore = await supertest(app).post(`/api/v1/issues/${id}/restore`);
      expect(restore.status).toBe(200);
      expect(restore.body.deletedAt).toBeNull();

      const get = await supertest(app).get(`/api/v1/issues/${id}`);
      expect(get.status).toBe(200);
    }));

  it('POST /issues/:id/restore returns 404 for a live issue', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const created = await supertest(app).post('/api/v1/issues').send(makeIssue());
      const res = await supertest(app).post(`/api/v1/issues/${created.body.id}/restore`);
      expect(res.status).toBe(404);
    }));
});
