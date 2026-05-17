import { Severity, Status } from '@espresso/schemas';

const SEVERITY_COLORS: Record<Severity, string> = {
  minor: 'bg-green-100 text-green-800',
  major: 'bg-amber-100 text-amber-800',
  critical: 'bg-red-100 text-red-800',
};

const STATUS_COLORS: Record<Status, string> = {
  open: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-amber-100 text-amber-800',
  resolved: 'bg-green-100 text-green-800',
};

const STATUS_LABELS: Record<Status, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
};

interface SeverityBadgeProps {
  value: Severity;
}

export function SeverityBadge({ value }: SeverityBadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${SEVERITY_COLORS[value]}`}>
      {value.charAt(0).toUpperCase() + value.slice(1)}
    </span>
  );
}

interface StatusBadgeProps {
  value: Status;
}

export function StatusBadge({ value }: StatusBadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[value]}`}>
      {STATUS_LABELS[value]}
    </span>
  );
}
