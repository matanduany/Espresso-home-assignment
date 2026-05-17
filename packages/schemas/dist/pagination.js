"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaginationMetaSchema = exports.PaginationQuerySchema = void 0;
exports.PaginatedResponseSchema = PaginatedResponseSchema;
const zod_1 = require("zod");
exports.PaginationQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().min(1).max(10000).default(1),
    pageSize: zod_1.z.coerce.number().int().min(1).max(100).default(20),
});
exports.PaginationMetaSchema = zod_1.z.object({
    page: zod_1.z.number().int(),
    pageSize: zod_1.z.number().int(),
    total: zod_1.z.number().int(),
    totalPages: zod_1.z.number().int(),
    hasNext: zod_1.z.boolean(),
    hasPrev: zod_1.z.boolean(),
});
function PaginatedResponseSchema(itemSchema) {
    return zod_1.z.object({
        data: zod_1.z.array(itemSchema),
        pagination: exports.PaginationMetaSchema,
    });
}
//# sourceMappingURL=pagination.js.map