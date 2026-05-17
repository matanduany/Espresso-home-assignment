import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import { createApp } from '../../../app.js';
import { withTransaction } from '../../helpers/withTransaction.js';
import { makeIssue } from '../../factories/issue.factory.js';

describe('Filters and search', () => {
  it('GET /issues returns issues sorted by createdAt DESC', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      await supertest(app).post('/api/v1/issues').send(makeIssue({ title: 'First' }));
      await supertest(app).post('/api/v1/issues').send(makeIssue({ title: 'Second' }));

      const res = await supertest(app).get('/api/v1/issues');
      expect(res.status).toBe(200);
      const titles = res.body.data.map((i: any) => i.title);
      expect(titles.indexOf('Second')).toBeLessThan(titles.indexOf('First'));
    }));

  it('GET /issues?status=open returns only open issues', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      await supertest(app).post('/api/v1/issues').send(makeIssue({ status: 'open' }));
      await supertest(app).post('/api/v1/issues').send(makeIssue({ status: 'resolved' }));

      const res = await supertest(app).get('/api/v1/issues?status=open');
      expect(res.status).toBe(200);
      expect(res.body.data.every((i: any) => i.status === 'open')).toBe(true);
    }));

  it('GET /issues?severity=critical returns only critical issues', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      await supertest(app).post('/api/v1/issues').send(makeIssue({ severity: 'critical' }));
      await supertest(app).post('/api/v1/issues').send(makeIssue({ severity: 'minor' }));

      const res = await supertest(app).get('/api/v1/issues?severity=critical');
      expect(res.status).toBe(200);
      expect(res.body.data.every((i: any) => i.severity === 'critical')).toBe(true);
    }));

  it('GET /issues?q= does case-insensitive title search', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      await supertest(app)
        .post('/api/v1/issues')
        .send(makeIssue({ title: 'Consent form missing' }));
      await supertest(app).post('/api/v1/issues').send(makeIssue({ title: 'Drug interaction' }));

      const res = await supertest(app).get('/api/v1/issues?q=consent');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      expect(res.body.data.every((i: any) => i.title.toLowerCase().includes('consent'))).toBe(true);
    }));

  it('GET /issues combines status + severity + q filters', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      await supertest(app)
        .post('/api/v1/issues')
        .send(makeIssue({ title: 'Drug interaction', severity: 'critical', status: 'open' }));
      await supertest(app)
        .post('/api/v1/issues')
        .send(makeIssue({ title: 'Drug interaction', severity: 'minor', status: 'open' }));

      const res = await supertest(app).get(
        '/api/v1/issues?status=open&severity=critical&q=drug',
      );
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      expect(res.body.data.every((i: any) => i.severity === 'critical' && i.status === 'open')).toBe(true);
    }));
});
