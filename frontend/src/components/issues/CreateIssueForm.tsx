import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CreateIssueSchema } from '@espresso/schemas';
import { issuesApi } from '../../api/issues.js';
import { IssueFormFields } from './IssueFormFields.js';

const INITIAL = { title: '', description: '', site: '', severity: 'minor', status: 'open' };

export function CreateIssueForm() {
  const queryClient = useQueryClient();
  const [fields, setFields] = useState(INITIAL);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [open, setOpen] = useState(false);

  const mutation = useMutation({
    mutationFn: issuesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setFields(INITIAL);
      setOpen(false);
      toast.success('Issue created');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  function handleChange(field: string, value: string) {
    setFields((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = CreateIssueSchema.safeParse({
      ...fields,
      site: fields.site || undefined,
    });
    if (!result.success) {
      const flat = result.error.flatten().fieldErrors;
      setErrors(
        Object.fromEntries(
          Object.entries(flat).map(([k, v]) => [k, v?.[0] ?? 'Invalid']),
        ),
      );
      return;
    }
    mutation.mutate(result.data);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mb-6 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        + New Issue
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-gray-900">New Issue</h2>
      <IssueFormFields values={fields} onChange={handleChange} errors={errors} />
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => { setOpen(false); setFields(INITIAL); setErrors({}); }}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {mutation.isPending ? 'Creating…' : 'Create Issue'}
        </button>
      </div>
    </form>
  );
}
