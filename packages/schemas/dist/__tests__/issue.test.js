"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const issue_js_1 = require("../issue.js");
(0, vitest_1.describe)('CreateIssueSchema', () => {
    (0, vitest_1.it)('accepts a valid issue', () => {
        const result = issue_js_1.CreateIssueSchema.safeParse({
            title: 'Test issue',
            description: 'Some description',
            severity: 'minor',
            status: 'open',
        });
        (0, vitest_1.expect)(result.success).toBe(true);
    });
    (0, vitest_1.it)('rejects missing title', () => {
        const result = issue_js_1.CreateIssueSchema.safeParse({ description: 'Desc', severity: 'minor' });
        (0, vitest_1.expect)(result.success).toBe(false);
    });
    (0, vitest_1.it)('rejects title over 200 characters', () => {
        const result = issue_js_1.CreateIssueSchema.safeParse({
            title: 'a'.repeat(201),
            description: 'Desc',
            severity: 'minor',
        });
        (0, vitest_1.expect)(result.success).toBe(false);
    });
    (0, vitest_1.it)('accepts title of exactly 200 characters', () => {
        const result = issue_js_1.CreateIssueSchema.safeParse({
            title: 'a'.repeat(200),
            description: 'Desc',
            severity: 'minor',
        });
        (0, vitest_1.expect)(result.success).toBe(true);
    });
    (0, vitest_1.it)('rejects invalid severity', () => {
        const result = issue_js_1.CreateIssueSchema.safeParse({
            title: 'Test',
            description: 'Desc',
            severity: 'high',
        });
        (0, vitest_1.expect)(result.success).toBe(false);
    });
    (0, vitest_1.it)('rejects uppercase severity', () => {
        const result = issue_js_1.CreateIssueSchema.safeParse({
            title: 'Test',
            description: 'Desc',
            severity: 'MINOR',
        });
        (0, vitest_1.expect)(result.success).toBe(false);
    });
    (0, vitest_1.it)('applies default severity=minor when omitted', () => {
        const result = issue_js_1.CreateIssueSchema.safeParse({ title: 'Test', description: 'Desc' });
        if (!result.success)
            throw result.error;
        (0, vitest_1.expect)(result.data.severity).toBe('minor');
    });
    (0, vitest_1.it)('applies default status=open when omitted', () => {
        const result = issue_js_1.CreateIssueSchema.safeParse({ title: 'Test', description: 'Desc' });
        if (!result.success)
            throw result.error;
        (0, vitest_1.expect)(result.data.status).toBe('open');
    });
});
(0, vitest_1.describe)('UpdateIssueSchema', () => {
    (0, vitest_1.it)('accepts partial update with just title', () => {
        const result = issue_js_1.UpdateIssueSchema.safeParse({ title: 'New title' });
        (0, vitest_1.expect)(result.success).toBe(true);
    });
    (0, vitest_1.it)('rejects empty body', () => {
        const result = issue_js_1.UpdateIssueSchema.safeParse({});
        (0, vitest_1.expect)(result.success).toBe(false);
    });
});
(0, vitest_1.describe)('IssueIdParamSchema', () => {
    (0, vitest_1.it)('accepts valid UUID', () => {
        const result = issue_js_1.IssueIdParamSchema.safeParse({ id: '00000000-0000-0000-0000-000000000000' });
        (0, vitest_1.expect)(result.success).toBe(true);
    });
    (0, vitest_1.it)('rejects non-UUID string', () => {
        const result = issue_js_1.IssueIdParamSchema.safeParse({ id: 'not-a-uuid' });
        (0, vitest_1.expect)(result.success).toBe(false);
    });
});
//# sourceMappingURL=issue.test.js.map