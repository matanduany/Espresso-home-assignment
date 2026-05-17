import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { issuesApi } from '../api/issues.js';
import { CreateIssueForm } from '../components/issues/CreateIssueForm.js';
import { FiltersBar } from '../components/issues/FiltersBar.js';
import { IssuesTable } from '../components/issues/IssuesTable.js';
import { Pagination } from '../components/issues/Pagination.js';
import { CSVUpload } from '../components/issues/CSVUpload.js';

export function IssuesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = {
    q: searchParams.get('q') ?? '',
    status: searchParams.get('status') ?? '',
    severity: searchParams.get('severity') ?? '',
    page: Number(searchParams.get('page') ?? 1),
    pageSize: Number(searchParams.get('pageSize') ?? 20),
    sortBy: searchParams.get('sortBy') ?? 'createdAt',
    sortDir: (searchParams.get('sortDir') ?? 'desc') as 'asc' | 'desc',
  };

  function setFilter(key: string, value: string) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
      if (key !== 'page') next.set('page', '1');
      return next;
    });
  }

  function clearFilters() {
    setSearchParams({});
  }

  function setPage(page: number) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(page));
      return next;
    });
  }

  function setSort(field: string) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      const currentField = next.get('sortBy') ?? 'createdAt';
      const currentDir = next.get('sortDir') ?? 'desc';
      next.set('sortBy', field);
      next.set('sortDir', currentField === field && currentDir === 'desc' ? 'asc' : 'desc');
      next.set('page', '1');
      return next;
    });
  }

  const queryKey = ['issues', filters];

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () =>
      issuesApi.list({
        page: filters.page,
        pageSize: filters.pageSize,
        ...(filters.q ? { q: filters.q } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.severity ? { severity: filters.severity } : {}),
        sortBy: filters.sortBy,
        sortDir: filters.sortDir,
      }),
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Issues</h1>
      <CreateIssueForm />
      <FiltersBar
        q={filters.q}
        status={filters.status}
        severity={filters.severity}
        onFilter={setFilter}
        onClear={clearFilters}
      />
      <IssuesTable
        data={data}
        isLoading={isLoading}
        filters={filters}
        sortBy={filters.sortBy}
        sortDir={filters.sortDir}
        onSort={setSort}
      />
      {data?.pagination && (
        <Pagination pagination={data.pagination} onPageChange={setPage} />
      )}
      <CSVUpload />
    </div>
  );
}
