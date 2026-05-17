import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Issue, UpdateIssueSchema } from '@espresso/schemas';
import { issuesApi } from '../../api/issues.js';
import { IssueFormFields } from './IssueFormFields.js';

interface EditIssueModalProps {
  issue: Issue;
  onClose: () => void;
}

export function EditIssueModal({ issue, onClose }: EditIssueModalProps) {
  const queryClient = useQueryClient();
  const [fields, setFields] = useState({
    title: issue.title,
    description: issue.description,
    site: issue.site ?? '',
    severity: issue.severity,
    status: issue.status,
  });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const mutation = useMutation({
    mutationFn: (data: Parameters<typeof issuesApi.update>[1]) =>
      issuesApi.update(issue.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Issue updated');
      onClose();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  function handleChange(field: string, value: string) {
    setFields((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = { ...fields, site: fields.site || undefined };
    const result = UpdateIssueSchema.safeParse(payload);
    if (!result.success) {
      const flat = result.error.flatten().fieldErrors;
      setErrors(Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, v?.[0] ?? 'Invalid'])));
      return;
    }
    mutation.mutate(result.data);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">
        <h2 className="mb-4 text-base font-semibold text-gray-900">Edit Issue</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <IssueFormFields values={fields} onChange={handleChange} errors={errors} />
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {mutation.isPending ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
