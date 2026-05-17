export const SEVERITY = ['minor', 'major', 'critical'] as const;
export const STATUS = ['open', 'in_progress', 'resolved'] as const;

export type Severity = (typeof SEVERITY)[number];
export type Status = (typeof STATUS)[number];
