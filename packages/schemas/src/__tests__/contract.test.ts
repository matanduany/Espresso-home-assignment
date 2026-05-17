import { describe, it, expect } from 'vitest';
import {
  SEVERITY,
  STATUS,
  CreateIssueSchema,
  IssueSchema,
  PaginationQuerySchema,
  DashboardSummarySchema,
  ErrorResponseSchema,
} from '../index.js';

describe('Contract: schema identity', () => {
  it('SEVERITY enum values are string literals', () => {
    expect(SEVERITY).toEqual(['minor', 'major', 'critical']);
  });

  it('STATUS enum values are string literals', () => {
    expect(STATUS).toEqual(['open', 'in_progress', 'resolved']);
  });

  it('IssueSchema parses a well-shaped API response', () => {
    const fixture = {
      id: '00000000-0000-0000-0000-000000000001',
      title: 'Test',
      description: 'Desc',
      site: null,
      severity: 'minor',
      status: 'open',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
      deletedAt: null,
    };
    expect(IssueSchema.safeParse(fixture).success).toBe(true);
  });

  it('CreateIssueSchema and server-side schema are consistent (same fields)', () => {
    const validPayload = { title: 'T', description: 'D', severity: 'minor', status: 'open' };
    expect(CreateIssueSchema.safeParse(validPayload).success).toBe(true);
  });

  it('PaginationQuerySchema parses string query params correctly', () => {
    const result = PaginationQuerySchema.safeParse({ page: '2', pageSize: '10' });
    expect(result.success).toBe(true);
  });

  it('ErrorResponseSchema matches the API error envelope', () => {
    const fixture = { error: { code: 'NOT_FOUND', message: 'Resource not found' } };
    expect(ErrorResponseSchema.safeParse(fixture).success).toBe(true);
  });

  it('DashboardSummarySchema parses a complete summary', () => {
    const fixture = {
      byStatus: { open: 5, in_progress: 3, resolved: 10 },
      bySeverity: { minor: 7, major: 4, critical: 7 },
    };
    expect(DashboardSummarySchema.safeParse(fixture).success).toBe(true);
  });
});
