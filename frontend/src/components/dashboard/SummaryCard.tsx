interface SummaryCardProps {
  label: string;
  count: number;
  colorClass: string;
  isLoading?: boolean;
}

export function SummaryCard({ label, count, colorClass, isLoading }: SummaryCardProps) {
  return (
    <div className={`rounded-lg border ${colorClass} p-5 shadow-sm`}>
      {isLoading ? (
        <div className="h-8 animate-pulse rounded bg-current opacity-20" />
      ) : (
        <p className="text-3xl font-bold">{count}</p>
      )}
      <p className="mt-1 text-sm font-medium opacity-80">{label}</p>
    </div>
  );
}
