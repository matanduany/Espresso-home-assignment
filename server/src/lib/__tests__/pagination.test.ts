import { describe, it, expect } from 'vitest';
import { buildPaginationMeta } from '../pagination.js';

describe('buildPaginationMeta', () => {
  it('calculates totalPages correctly', () => {
    const meta = buildPaginationMeta(137, 1, 20);
    expect(meta.totalPages).toBe(7);
    expect(meta.total).toBe(137);
  });

  it('hasNext true on first page of many', () => {
    expect(buildPaginationMeta(137, 1, 20).hasNext).toBe(true);
    expect(buildPaginationMeta(137, 1, 20).hasPrev).toBe(false);
  });

  it('hasPrev true on last page', () => {
    const meta = buildPaginationMeta(137, 7, 20);
    expect(meta.hasNext).toBe(false);
    expect(meta.hasPrev).toBe(true);
  });

  it('handles total=0', () => {
    const meta = buildPaginationMeta(0, 1, 20);
    expect(meta.total).toBe(0);
    expect(meta.totalPages).toBe(1);
    expect(meta.hasNext).toBe(false);
  });

  it('handles exact fit: total=20, pageSize=20', () => {
    const meta = buildPaginationMeta(20, 1, 20);
    expect(meta.totalPages).toBe(1);
    expect(meta.hasNext).toBe(false);
  });

  it('handles total=21, pageSize=20', () => {
    const meta = buildPaginationMeta(21, 1, 20);
    expect(meta.totalPages).toBe(2);
    expect(meta.hasNext).toBe(true);
  });
});
