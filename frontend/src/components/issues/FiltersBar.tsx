import { useState, useEffect } from 'react';
import { SEVERITY, STATUS } from '@espresso/schemas';

interface FiltersBarProps {
  q: string;
  status: string;
  severity: string;
  onFilter: (key: string, value: string) => void;
  onClear: () => void;
}

export function FiltersBar({ q, status, severity, onFilter, onClear }: FiltersBarProps) {
  const [localQ, setLocalQ] = useState(q);

  useEffect(() => {
    setLocalQ(q);
  }, [q]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localQ !== q) onFilter('q', localQ);
    }, 300);
    return () => clearTimeout(timer);
  }, [localQ]);

  const hasFilters = q || status || severity;

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <input
        type="text"
        placeholder="Search title…"
        value={localQ}
        onChange={(e) => setLocalQ(e.target.value)}
        className="rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none w-56"
        aria-label="Search issues"
      />

      <select
        value={status}
        onChange={(e) => onFilter('status', e.target.value)}
        className="rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:outline-none"
        aria-label="Filter by status"
      >
        <option value="">All statuses</option>
        {STATUS.map((s) => (
          <option key={s} value={s}>
            {s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
          </option>
        ))}
      </select>

      <select
        value={severity}
        onChange={(e) => onFilter('severity', e.target.value)}
        className="rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:outline-none"
        aria-label="Filter by severity"
      >
        <option value="">All severities</option>
        {SEVERITY.map((s) => (
          <option key={s} value={s}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </option>
        ))}
      </select>

      {hasFilters && (
        <button
          onClick={onClear}
          className="text-sm text-gray-500 underline hover:text-gray-700"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
