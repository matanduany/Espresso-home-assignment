import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import { createApp } from '../../../app.js';
import { withTransaction } from '../../helpers/withTransaction.js';
import { makeIssue } from '../../factories/issue.factory.js';

describe('CRUD', () => {
  it('POST /issues creates an issue and returns 201', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const payload = makeIssue({ title: 'Test Issue', severity: 'critical' });
      const res = await supertest(app).post('/api/v1/issues').send(payload);

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.title).toBe('Test Issue');
      expect(res.body.deletedAt).toBeNull();
    }));

  it('POST /issues returns 400 on missing title', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const res = await supertest(app)
        .post('/api/v1/issues')
        .send({ description: 'Missing title' });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    }));

  it('POST /issues returns 400 on invalid severity', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const res = await supertest(app)
        .post('/api/v1/issues')
        .send(makeIssue({ severity: 'high' as any }));

      expect(res.status).toBe(400);
    }));

  it('GET /issues/:id returns the issue', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const created = await supertest(app).post('/api/v1/issues').send(makeIssue());
      const res = await supertest(app).get(`/api/v1/issues/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(created.body.id);
    }));

  it('GET /issues/:id returns 404 for unknown UUID', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const res = await supertest(app).get(
        '/api/v1/issues/00000000-0000-0000-0000-000000000000',
      );
      expect(res.status).toBe(404);
    }));

  it('GET /issues/:id returns 400 for malformed UUID', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const res = await supertest(app).get('/api/v1/issues/not-a-uuid');
      expect(res.status).toBe(400);
    }));

  it('PATCH /issues/:id updates the issue', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const created = await supertest(app).post('/api/v1/issues').send(makeIssue());
      const res = await supertest(app)
        .patch(`/api/v1/issues/${created.body.id}`)
        .send({ title: 'Updated title' });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Updated title');
      expect(new Date(res.body.updatedAt).getTime()).toBeGreaterThanOrEqual(
        new Date(res.body.createdAt).getTime(),
      );
    }));

  it('PATCH /issues/:id returns 400 for empty body', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const created = await supertest(app).post('/api/v1/issues').send(makeIssue());
      const res = await supertest(app)
        .patch(`/api/v1/issues/${created.body.id}`)
        .send({});

      expect(res.status).toBe(400);
    }));
});
