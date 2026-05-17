import { describe, it, expect, beforeAll } from 'vitest';
import supertest from 'supertest';
import { createApp } from '../../../app.js';
import { withTransaction } from '../../helpers/withTransaction.js';
import { makeIssue } from '../../factories/issue.factory.js';

describe('Pagination', () => {
  it('returns page 1 of 3 correctly for 50 issues', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      // Seed 50 issues
      for (let i = 0; i < 50; i++) {
        const issue = makeIssue();
        await db.issue.create({ data: { ...issue, site: issue.site ?? null } });
      }
      const res = await supertest(app).get('/api/v1/issues?page=1&pageSize=20');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(20);
      expect(res.body.pagination.total).toBe(50);
      expect(res.body.pagination.totalPages).toBe(3);
      expect(res.body.pagination.hasNext).toBe(true);
      expect(res.body.pagination.hasPrev).toBe(false);
    }));

  it('returns page 2 correctly', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      for (let i = 0; i < 50; i++) {
        const issue = makeIssue();
        await db.issue.create({ data: { ...issue, site: issue.site ?? null } });
      }
      const res = await supertest(app).get('/api/v1/issues?page=2&pageSize=20');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(20);
      expect(res.body.pagination.hasNext).toBe(true);
      expect(res.body.pagination.hasPrev).toBe(true);
    }));

  it('returns page 3 with remaining 10 rows', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      for (let i = 0; i < 50; i++) {
        const issue = makeIssue();
        await db.issue.create({ data: { ...issue, site: issue.site ?? null } });
      }
      const res = await supertest(app).get('/api/v1/issues?page=3&pageSize=20');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(10);
      expect(res.body.pagination.hasNext).toBe(false);
    }));

  it('returns 400 for pageSize=101', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const res = await supertest(app).get('/api/v1/issues?pageSize=101');
      expect(res.status).toBe(400);
    }));

  it('returns 400 for page=0', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const res = await supertest(app).get('/api/v1/issues?page=0');
      expect(res.status).toBe(400);
    }));

  it('returns empty data for page beyond range', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const res = await supertest(app).get('/api/v1/issues?page=999&pageSize=20');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(0);
      expect(res.body.pagination).toBeDefined();
    }));
});
