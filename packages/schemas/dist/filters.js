"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListIssuesQuerySchema = exports.SORT_DIRS = exports.SORT_FIELDS = void 0;
const zod_1 = require("zod");
const enums_js_1 = require("./enums.js");
const pagination_js_1 = require("./pagination.js");
exports.SORT_FIELDS = ['createdAt', 'site', 'severity', 'status'];
exports.SORT_DIRS = ['asc', 'desc'];
exports.ListIssuesQuerySchema = pagination_js_1.PaginationQuerySchema.extend({
    q: zod_1.z.string().optional(),
    status: zod_1.z.enum(enums_js_1.STATUS).optional(),
    severity: zod_1.z.enum(enums_js_1.SEVERITY).optional(),
    sortBy: zod_1.z.enum(exports.SORT_FIELDS).optional().default('createdAt'),
    sortDir: zod_1.z.enum(exports.SORT_DIRS).optional().default('desc'),
});
//# sourceMappingURL=filters.js.map