"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const pagination_js_1 = require("../pagination.js");
(0, vitest_1.describe)('PaginationQuerySchema', () => {
    (0, vitest_1.it)('coerces string page to number', () => {
        const result = pagination_js_1.PaginationQuerySchema.safeParse({ page: '3', pageSize: '10' });
        if (!result.success)
            throw result.error;
        (0, vitest_1.expect)(result.data.page).toBe(3);
        (0, vitest_1.expect)(result.data.pageSize).toBe(10);
    });
    (0, vitest_1.it)('applies defaults when omitted', () => {
        const result = pagination_js_1.PaginationQuerySchema.safeParse({});
        if (!result.success)
            throw result.error;
        (0, vitest_1.expect)(result.data.page).toBe(1);
        (0, vitest_1.expect)(result.data.pageSize).toBe(20);
    });
    (0, vitest_1.it)('rejects page=0', () => {
        (0, vitest_1.expect)(pagination_js_1.PaginationQuerySchema.safeParse({ page: 0 }).success).toBe(false);
    });
    (0, vitest_1.it)('rejects pageSize=0', () => {
        (0, vitest_1.expect)(pagination_js_1.PaginationQuerySchema.safeParse({ pageSize: 0 }).success).toBe(false);
    });
    (0, vitest_1.it)('rejects pageSize=101', () => {
        (0, vitest_1.expect)(pagination_js_1.PaginationQuerySchema.safeParse({ pageSize: 101 }).success).toBe(false);
    });
    (0, vitest_1.it)('accepts pageSize=100', () => {
        (0, vitest_1.expect)(pagination_js_1.PaginationQuerySchema.safeParse({ pageSize: 100 }).success).toBe(true);
    });
    (0, vitest_1.it)('rejects non-numeric page string', () => {
        (0, vitest_1.expect)(pagination_js_1.PaginationQuerySchema.safeParse({ page: 'abc' }).success).toBe(false);
    });
});
//# sourceMappingURL=pagination.test.js.map