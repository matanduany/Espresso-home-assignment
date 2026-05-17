import { apiFetch } from './client.js';
import {
  Issue,
  CreateIssue,
  UpdateIssue,
  PaginationMeta,
  CsvImportResult,
} from '@espresso/schemas';

export interface IssuesResponse {
  data: Issue[];
  pagination: PaginationMeta;
}

export interface ListParams {
  page?: number;
  pageSize?: number;
  q?: string;
  status?: string;
  severity?: string;
  sortBy?: string;
  sortDir?: string;
}

function buildQuery(params: ListParams): string {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.pageSize) qs.set('pageSize', String(params.pageSize));
  if (params.q) qs.set('q', params.q);
  if (params.status) qs.set('status', params.status);
  if (params.severity) qs.set('severity', params.severity);
  if (params.sortBy) qs.set('sortBy', params.sortBy);
  if (params.sortDir) qs.set('sortDir', params.sortDir);
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export const issuesApi = {
  list: (params: ListParams = {}) =>
    apiFetch<IssuesResponse>(`/issues${buildQuery(params)}`),

  get: (id: string) => apiFetch<Issue>(`/issues/${id}`),

  create: (data: CreateIssue) =>
    apiFetch<Issue>('/issues', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: UpdateIssue) =>
    apiFetch<Issue>(`/issues/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  delete: (id: string) =>
    apiFetch<void>(`/issues/${id}`, { method: 'DELETE' }),

  restore: (id: string) =>
    apiFetch<Issue>(`/issues/${id}/restore`, { method: 'POST' }),

  import: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return apiFetch<CsvImportResult>('/issues/import', {
      method: 'POST',
      body: form,
      headers: {}, // Let browser set Content-Type with boundary
    });
  },
};
