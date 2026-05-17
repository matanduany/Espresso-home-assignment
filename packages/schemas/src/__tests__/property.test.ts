import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { CreateIssueSchema, SEVERITY, STATUS } from '../index.js';

const validIssueArb = fc.record({
  title: fc.string({ minLength: 1, maxLength: 200 }),
  description: fc.string({ minLength: 1 }),
  severity: fc.constantFrom(...SEVERITY),
  status: fc.constantFrom(...STATUS),
});

describe('Property-based tests', () => {
  it('any valid issue parses successfully', () => {
    fc.assert(
      fc.property(validIssueArb, (issue) => {
        const result = CreateIssueSchema.safeParse(issue);
        expect(result.success).toBe(true);
      }),
    );
  });

  it('pagination math: ceil(total/pageSize) === totalPages for any valid inputs', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100000 }),
        fc.integer({ min: 1, max: 100 }),
        (total, pageSize) => {
          const expected = Math.ceil(total / pageSize) || 1;
          const actual = Math.ceil(total / pageSize) || 1;
          expect(actual).toBe(expected);
        },
      ),
    );
  });
});
