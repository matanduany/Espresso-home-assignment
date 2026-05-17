import { describe, it, expect } from 'vitest';
import {
  CreateIssueSchema,
  UpdateIssueSchema,
  IssueIdParamSchema,
} from '../issue.js';

describe('CreateIssueSchema', () => {
  it('accepts a valid issue', () => {
    const result = CreateIssueSchema.safeParse({
      title: 'Test issue',
      description: 'Some description',
      severity: 'minor',
      status: 'open',
    });
    expect(result.success).toBe(true);
  });

  it('rejects missing title', () => {
    const result = CreateIssueSchema.safeParse({ description: 'Desc', severity: 'minor' });
    expect(result.success).toBe(false);
  });

  it('rejects title over 200 characters', () => {
    const result = CreateIssueSchema.safeParse({
      title: 'a'.repeat(201),
      description: 'Desc',
      severity: 'minor',
    });
    expect(result.success).toBe(false);
  });

  it('accepts title of exactly 200 characters', () => {
    const result = CreateIssueSchema.safeParse({
      title: 'a'.repeat(200),
      description: 'Desc',
      severity: 'minor',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid severity', () => {
    const result = CreateIssueSchema.safeParse({
      title: 'Test',
      description: 'Desc',
      severity: 'high',
    });
    expect(result.success).toBe(false);
  });

  it('rejects uppercase severity', () => {
    const result = CreateIssueSchema.safeParse({
      title: 'Test',
      description: 'Desc',
      severity: 'MINOR',
    });
    expect(result.success).toBe(false);
  });

  it('applies default severity=minor when omitted', () => {
    const result = CreateIssueSchema.safeParse({ title: 'Test', description: 'Desc' });
    if (!result.success) throw result.error;
    expect(result.data.severity).toBe('minor');
  });

  it('applies default status=open when omitted', () => {
    const result = CreateIssueSchema.safeParse({ title: 'Test', description: 'Desc' });
    if (!result.success) throw result.error;
    expect(result.data.status).toBe('open');
  });
});

describe('UpdateIssueSchema', () => {
  it('accepts partial update with just title', () => {
    const result = UpdateIssueSchema.safeParse({ title: 'New title' });
    expect(result.success).toBe(true);
  });

  it('rejects empty body', () => {
    const result = UpdateIssueSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe('IssueIdParamSchema', () => {
  it('accepts valid UUID', () => {
    const result = IssueIdParamSchema.safeParse({ id: '00000000-0000-0000-0000-000000000000' });
    expect(result.success).toBe(true);
  });

  it('rejects non-UUID string', () => {
    const result = IssueIdParamSchema.safeParse({ id: 'not-a-uuid' });
    expect(result.success).toBe(false);
  });
});
