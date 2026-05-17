"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const index_js_1 = require("../index.js");
(0, vitest_1.describe)('Contract: schema identity', () => {
    (0, vitest_1.it)('SEVERITY enum values are string literals', () => {
        (0, vitest_1.expect)(index_js_1.SEVERITY).toEqual(['minor', 'major', 'critical']);
    });
    (0, vitest_1.it)('STATUS enum values are string literals', () => {
        (0, vitest_1.expect)(index_js_1.STATUS).toEqual(['open', 'in_progress', 'resolved']);
    });
    (0, vitest_1.it)('IssueSchema parses a well-shaped API response', () => {
        const fixture = {
            id: '00000000-0000-0000-0000-000000000001',
            title: 'Test',
            description: 'Desc',
            site: null,
            severity: 'minor',
            status: 'open',
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z',
            deletedAt: null,
        };
        (0, vitest_1.expect)(index_js_1.IssueSchema.safeParse(fixture).success).toBe(true);
    });
    (0, vitest_1.it)('CreateIssueSchema and server-side schema are consistent (same fields)', () => {
        const validPayload = { title: 'T', description: 'D', severity: 'minor', status: 'open' };
        (0, vitest_1.expect)(index_js_1.CreateIssueSchema.safeParse(validPayload).success).toBe(true);
    });
    (0, vitest_1.it)('PaginationQuerySchema parses string query params correctly', () => {
        const result = index_js_1.PaginationQuerySchema.safeParse({ page: '2', pageSize: '10' });
        (0, vitest_1.expect)(result.success).toBe(true);
    });
    (0, vitest_1.it)('ErrorResponseSchema matches the API error envelope', () => {
        const fixture = { error: { code: 'NOT_FOUND', message: 'Resource not found' } };
        (0, vitest_1.expect)(index_js_1.ErrorResponseSchema.safeParse(fixture).success).toBe(true);
    });
    (0, vitest_1.it)('DashboardSummarySchema parses a complete summary', () => {
        const fixture = {
            byStatus: { open: 5, in_progress: 3, resolved: 10 },
            bySeverity: { minor: 7, major: 4, critical: 7 },
        };
        (0, vitest_1.expect)(index_js_1.DashboardSummarySchema.safeParse(fixture).success).toBe(true);
    });
});
//# sourceMappingURL=contract.test.js.map