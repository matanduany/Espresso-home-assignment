import { apiFetch } from './client.js';
import { DashboardSummary } from '@espresso/schemas';

export const dashboardApi = {
  getSummary: () => apiFetch<DashboardSummary>('/dashboard/summary'),
};
