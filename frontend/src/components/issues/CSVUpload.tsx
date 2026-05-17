import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CsvRowError } from '@espresso/schemas';
import { issuesApi } from '../../api/issues.js';

export function CSVUpload() {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);

  const mutation = useMutation({
    mutationFn: issuesApi.import,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      if (result.errors.length === 0) {
        toast.success(`Imported ${result.inserted} issues`);
      } else {
        toast.warning(`Imported ${result.inserted} issues, ${result.errors.length} errors`);
      }
    },
    onError: (err: Error) => toast.error(`Import failed: ${err.message}`),
    onSettled: () => {
      if (inputRef.current) inputRef.current.value = '';
    },
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) mutation.mutate(file);
  }

  return (
    <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-4">
      <div className="flex items-center gap-4">
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          onChange={handleChange}
          className="hidden"
          id="csv-upload"
        />
        <label
          htmlFor="csv-upload"
          className="cursor-pointer rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          {mutation.isPending ? 'Importing…' : 'Import CSV'}
        </label>
        <span className="text-sm text-gray-400">Accepts .csv files up to 5 MB</span>
      </div>

      {mutation.isSuccess && mutation.data.errors.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm text-amber-700">
            {mutation.data.errors.length} row error(s) — click to expand
          </summary>
          <ul className="mt-2 space-y-1">
            {mutation.data.errors.map((err: CsvRowError, i: number) => (
              <li key={i} className="text-xs text-red-600">
                Row {err.row}{err.field ? ` (${err.field})` : ''}: {err.message}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
