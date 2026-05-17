import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import { createApp } from '../../../app.js';
import { withTransaction } from '../../helpers/withTransaction.js';

describe('Health', () => {
  it('GET /healthz returns 200 when DB is reachable', () =>
    withTransaction(async (db) => {
      const app = createApp(db as any);
      const res = await supertest(app).get('/healthz');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    }));
});
