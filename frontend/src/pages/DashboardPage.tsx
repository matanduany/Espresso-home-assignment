import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/dashboard.js';
import { DashboardCards } from '../components/dashboard/DashboardCards.js';

export function DashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardApi.getSummary,
    refetchInterval: 30_000,
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Dashboard</h1>
      <DashboardCards data={data} isLoading={isLoading} isError={isError} />
    </div>
  );
}
