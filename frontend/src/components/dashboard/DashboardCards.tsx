import { DashboardSummary } from '@espresso/schemas';
import { SummaryCard } from './SummaryCard.js';

interface DashboardCardsProps {
  data: DashboardSummary | undefined;
  isLoading: boolean;
  isError: boolean;
}

export function DashboardCards({ data, isLoading, isError }: DashboardCardsProps) {
  if (isError) {
    return <p className="text-red-600">Failed to load dashboard data.</p>;
  }

  const byStatus = data?.byStatus ?? { open: 0, in_progress: 0, resolved: 0 };
  const bySeverity = data?.bySeverity ?? { minor: 0, major: 0, critical: 0 };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">By Status</h2>
        <div className="grid grid-cols-3 gap-4">
          <SummaryCard label="Open" count={byStatus.open} colorClass="border-blue-200 bg-blue-50 text-blue-800" isLoading={isLoading} />
          <SummaryCard label="In Progress" count={byStatus.in_progress} colorClass="border-amber-200 bg-amber-50 text-amber-800" isLoading={isLoading} />
          <SummaryCard label="Resolved" count={byStatus.resolved} colorClass="border-green-200 bg-green-50 text-green-800" isLoading={isLoading} />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">By Severity</h2>
        <div className="grid grid-cols-3 gap-4">
          <SummaryCard label="Minor" count={bySeverity.minor} colorClass="border-green-200 bg-green-50 text-green-800" isLoading={isLoading} />
          <SummaryCard label="Major" count={bySeverity.major} colorClass="border-amber-200 bg-amber-50 text-amber-800" isLoading={isLoading} />
          <SummaryCard label="Critical" count={bySeverity.critical} colorClass="border-red-200 bg-red-50 text-red-800" isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
