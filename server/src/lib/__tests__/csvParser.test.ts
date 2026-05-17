import { describe, it, expect } from 'vitest';
import { parseIssueCsv } from '../csvParser.js';

function csv(content: string): Buffer {
  return Buffer.from(content, 'utf-8');
}

describe('parseIssueCsv', () => {
  const VALID_CSV = `title,description,site,severity,status
Consent form missing,Patient consent form not signed,Site-101,critical,open
Drug interaction,Potential interaction flagged,Site-202,major,in_progress
Wrong dosage,Patient received wrong dose,Site-101,critical,open
Lab results delayed,Lab results not received in time,Site-303,minor,resolved`;

  it('parses a valid CSV correctly', () => {
    const { rows, errors } = parseIssueCsv(csv(VALID_CSV));
    expect(rows.length).toBe(4);
    expect(errors.length).toBe(0);
    expect(rows[0]?.title).toBe('Consent form missing');
  });

  it('returns error for missing required column (no title)', () => {
    const bad = `description,severity,status\nMissing title,minor,open`;
    const { rows, errors } = parseIssueCsv(csv(bad));
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]?.row).toBe(2);
  });

  it('returns error for invalid severity enum', () => {
    const bad = `title,description,severity,status\nTest,Desc,high,open`;
    const { rows, errors } = parseIssueCsv(csv(bad));
    expect(errors.length).toBe(1);
    expect(errors[0]?.field).toContain('severity');
  });

  it('skips empty trailing lines', () => {
    const withTrailing = VALID_CSV + '\n\n';
    const { rows } = parseIssueCsv(csv(withTrailing));
    expect(rows.length).toBe(4);
  });

  it('handles quoted commas in description', () => {
    const withQuote = `title,description,severity,status\nTest,"Comma, in description",minor,open`;
    const { rows } = parseIssueCsv(csv(withQuote));
    expect(rows[0]?.description).toBe('Comma, in description');
  });

  it('strips BOM from Windows-saved CSV', () => {
    const bom = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(VALID_CSV)]);
    const { rows, errors } = parseIssueCsv(bom);
    expect(errors.length).toBe(0);
    expect(rows.length).toBe(4);
  });

  it('returns empty result for empty file', () => {
    const { rows, errors } = parseIssueCsv(csv(''));
    expect(rows.length).toBe(0);
    expect(errors.length).toBe(0);
  });

  it('handles partial errors: returns successes and errors separately', () => {
    const mixed = `title,description,severity,status
Good issue,Good desc,minor,open
,Missing title,high,open`;
    const { rows, errors } = parseIssueCsv(csv(mixed));
    expect(rows.length).toBe(1);
    expect(errors.length).toBe(1);
  });
});
