import { describe, it, expect } from 'vitest';
import { PaginationQuerySchema } from '../pagination.js';

describe('PaginationQuerySchema', () => {
  it('coerces string page to number', () => {
    const result = PaginationQuerySchema.safeParse({ page: '3', pageSize: '10' });
    if (!result.success) throw result.error;
    expect(result.data.page).toBe(3);
    expect(result.data.pageSize).toBe(10);
  });

  it('applies defaults when omitted', () => {
    const result = PaginationQuerySchema.safeParse({});
    if (!result.success) throw result.error;
    expect(result.data.page).toBe(1);
    expect(result.data.pageSize).toBe(20);
  });

  it('rejects page=0', () => {
    expect(PaginationQuerySchema.safeParse({ page: 0 }).success).toBe(false);
  });

  it('rejects pageSize=0', () => {
    expect(PaginationQuerySchema.safeParse({ pageSize: 0 }).success).toBe(false);
  });

  it('rejects pageSize=101', () => {
    expect(PaginationQuerySchema.safeParse({ pageSize: 101 }).success).toBe(false);
  });

  it('accepts pageSize=100', () => {
    expect(PaginationQuerySchema.safeParse({ pageSize: 100 }).success).toBe(true);
  });

  it('rejects non-numeric page string', () => {
    expect(PaginationQuerySchema.safeParse({ page: 'abc' }).success).toBe(false);
  });
});
