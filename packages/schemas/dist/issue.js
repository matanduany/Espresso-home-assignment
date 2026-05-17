"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IssueIdParamSchema = exports.UpdateIssueSchema = exports.CreateIssueSchema = exports.IssueSchema = void 0;
const zod_1 = require("zod");
const enums_js_1 = require("./enums.js");
exports.IssueSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    title: zod_1.z.string(),
    description: zod_1.z.string(),
    site: zod_1.z.string().nullable(),
    severity: zod_1.z.enum(enums_js_1.SEVERITY),
    status: zod_1.z.enum(enums_js_1.STATUS),
    createdAt: zod_1.z.string().datetime(),
    updatedAt: zod_1.z.string().datetime(),
    deletedAt: zod_1.z.string().datetime().nullable(),
});
exports.CreateIssueSchema = zod_1.z.object({
    title: zod_1.z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or fewer'),
    description: zod_1.z.string().min(1, 'Description is required'),
    site: zod_1.z.string().max(50).optional(),
    severity: zod_1.z.enum(enums_js_1.SEVERITY).default('minor'),
    status: zod_1.z.enum(enums_js_1.STATUS).default('open'),
});
exports.UpdateIssueSchema = exports.CreateIssueSchema.partial().refine((obj) => Object.keys(obj).length > 0, { message: 'At least one field is required' });
exports.IssueIdParamSchema = zod_1.z.object({
    id: zod_1.z.string().uuid('Invalid issue ID'),
});
//# sourceMappingURL=issue.js.map