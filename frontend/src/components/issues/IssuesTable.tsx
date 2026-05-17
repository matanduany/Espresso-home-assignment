import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Issue } from '@espresso/schemas';
import { issuesApi, IssuesResponse } from '../../api/issues.js';
import { SeverityBadge, StatusBadge } from '../ui/Badge.js';
import { ConfirmDialog } from '../ui/ConfirmDialog.js';
import { EditIssueModal } from './EditIssueModal.js';
import { EmptyState } from '../ui/EmptyState.js';

interface IssuesTableProps {
  data: IssuesResponse | undefined;
  isLoading: boolean;
  filters: object;
  sortBy: string;
  sortDir: 'asc' | 'desc';
  onSort: (field: string) => void;
}

function SortIcon({ active, dir }: { active: boolean; dir: 'asc' | 'desc' }) {
  if (!active) return <span className="ml-1 text-gray-300">↕</span>;
  return <span className="ml-1">{dir === 'asc' ? '↑' : '↓'}</span>;
}

export function IssuesTable({ data, isLoading, filters, sortBy, sortDir, onSort }: IssuesTableProps) {
  const queryClient = useQueryClient();
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const resolveMutation = useMutation({
    mutationFn: (id: string) => issuesApi.update(id, { status: 'resolved' }),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['issues'] });
      const snapshot = queryClient.getQueryData<IssuesResponse>(['issues', filters]);
      queryClient.setQueryData<IssuesResponse>(['issues', filters], (old) => {
        if (!old) return old;
        return { ...old, data: old.data.map((i) => (i.id === id ? { ...i, status: 'resolved' as const } : i)) };
      });
      return { snapshot };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.snapshot) queryClient.setQueryData(['issues', filters], ctx.snapshot);
      toast.error('Failed to resolve issue');
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['issues'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: issuesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Issue deleted');
      setDeletingId(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 rounded bg-gray-200" />
        ))}
      </div>
    );
  }

  if (!data?.data.length) {
    return <EmptyState title="No issues found" description="Create one above or adjust your filters." />;
  }

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 bg-white text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-500">Title</th>
              {(['site', 'severity', 'status', 'createdAt'] as const).map((field) => (
                <th
                  key={field}
                  className="px-4 py-3 text-left font-medium text-gray-500 cursor-pointer select-none hover:text-gray-800"
                  onClick={() => onSort(field)}
                >
                  {field === 'createdAt' ? 'Created' : field.charAt(0).toUpperCase() + field.slice(1)}
                  <SortIcon active={sortBy === field} dir={sortDir} />
                </th>
              ))}
              <th className="px-4 py-3 text-left font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.data.map((issue) => (
              <tr key={issue.id} className="hover:bg-gray-50">
                <td className="max-w-xs px-4 py-3 font-medium text-gray-900 truncate">{issue.title}</td>
                <td className="px-4 py-3 text-gray-500">{issue.site ?? '—'}</td>
                <td className="px-4 py-3">
                  <SeverityBadge value={issue.severity} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge value={issue.status} />
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {new Date(issue.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {issue.status !== 'resolved' && (
                      <button
                        onClick={() => resolveMutation.mutate(issue.id)}
                        disabled={resolveMutation.isPending}
                        className="text-xs text-green-600 hover:underline disabled:opacity-50"
                      >
                        Resolve
                      </button>
                    )}
                    <button
                      onClick={() => setEditingIssue(issue)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeletingId(issue.id)}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingIssue && (
        <EditIssueModal issue={editingIssue} onClose={() => setEditingIssue(null)} />
      )}

      {deletingId && (
        <ConfirmDialog
          title="Delete issue?"
          message="This will soft-delete the issue. It can be restored later."
          onConfirm={() => deleteMutation.mutate(deletingId)}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </>
  );
}
