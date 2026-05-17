"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CsvImportResultSchema = exports.CsvRowErrorSchema = exports.CsvRowSchema = void 0;
const zod_1 = require("zod");
const enums_js_1 = require("./enums.js");
exports.CsvRowSchema = zod_1.z.object({
    title: zod_1.z.string().min(1).max(200),
    description: zod_1.z.string().min(1),
    site: zod_1.z.string().max(50).optional(),
    severity: zod_1.z.enum(enums_js_1.SEVERITY),
    status: zod_1.z.enum(enums_js_1.STATUS).default('open'),
    createdAt: zod_1.z.coerce.date().optional(),
});
exports.CsvRowErrorSchema = zod_1.z.object({
    row: zod_1.z.number().int(),
    field: zod_1.z.string().optional(),
    message: zod_1.z.string(),
});
exports.CsvImportResultSchema = zod_1.z.object({
    inserted: zod_1.z.number().int(),
    skipped: zod_1.z.number().int(),
    errors: zod_1.z.array(exports.CsvRowErrorSchema),
});
//# sourceMappingURL=csv.js.map