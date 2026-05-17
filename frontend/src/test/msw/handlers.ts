import { http, HttpResponse } from 'msw';

const MOCK_ISSUE = {
  id: '00000000-0000-0000-0000-000000000001',
  title: 'Test Issue',
  description: 'A test issue description',
  site: 'Site-101',
  severity: 'minor',
  status: 'open',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  deletedAt: null,
};

const MOCK_PAGINATION = {
  page: 1,
  pageSize: 20,
  total: 1,
  totalPages: 1,
  hasNext: false,
  hasPrev: false,
};

export const handlers = [
  http.get('/api/v1/issues', () =>
    HttpResponse.json({ data: [MOCK_ISSUE], pagination: MOCK_PAGINATION }),
  ),

  http.post('/api/v1/issues', () => HttpResponse.json(MOCK_ISSUE, { status: 201 })),

  http.patch('/api/v1/issues/:id', () => HttpResponse.json(MOCK_ISSUE)),

  http.delete('/api/v1/issues/:id', () => new HttpResponse(null, { status: 204 })),

  http.post('/api/v1/issues/:id/restore', () => HttpResponse.json(MOCK_ISSUE)),

  http.post('/api/v1/issues/import', () =>
    HttpResponse.json({ inserted: 4, skipped: 0, errors: [] }),
  ),

  http.get('/api/v1/dashboard/summary', () =>
    HttpResponse.json({
      byStatus: { open: 5, in_progress: 3, resolved: 10 },
      bySeverity: { minor: 7, major: 4, critical: 7 },
    }),
  ),
];
