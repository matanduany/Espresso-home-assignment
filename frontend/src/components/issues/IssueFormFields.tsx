import { SEVERITY, STATUS } from '@espresso/schemas';

interface IssueFormFieldsProps {
  values: {
    title: string;
    description: string;
    site: string;
    severity: string;
    status: string;
  };
  onChange: (field: string, value: string) => void;
  errors: Record<string, string | undefined>;
}

export function IssueFormFields({ values, onChange, errors }: IssueFormFieldsProps) {
  return (
    <>
      <div>
        <label htmlFor="field-title" className="mb-1 block text-sm font-medium text-gray-700">Title *</label>
        <input
          id="field-title"
          type="text"
          maxLength={200}
          value={values.title}
          onChange={(e) => onChange('title', e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="field-description" className="mb-1 block text-sm font-medium text-gray-700">Description *</label>
        <textarea
          id="field-description"
          rows={3}
          value={values.description}
          onChange={(e) => onChange('description', e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
      </div>

      <div>
        <label htmlFor="field-site" className="mb-1 block text-sm font-medium text-gray-700">Site</label>
        <input
          id="field-site"
          type="text"
          maxLength={50}
          value={values.site}
          onChange={(e) => onChange('site', e.target.value)}
          placeholder="e.g. Site-101"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="field-severity" className="mb-1 block text-sm font-medium text-gray-700">Severity</label>
          <select
            id="field-severity"
            value={values.severity}
            onChange={(e) => onChange('severity', e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
          >
            {SEVERITY.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="field-status" className="mb-1 block text-sm font-medium text-gray-700">Status</label>
          <select
            id="field-status"
            value={values.status}
            onChange={(e) => onChange('status', e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
          >
            {STATUS.map((s) => (
              <option key={s} value={s}>
                {s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
              </option>
            ))}
          </select>
        </div>
      </div>
    </>
  );
}
