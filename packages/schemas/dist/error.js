"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorResponseSchema = exports.ErrorDetailSchema = void 0;
const zod_1 = require("zod");
exports.ErrorDetailSchema = zod_1.z.object({
    code: zod_1.z.string(),
    message: zod_1.z.string(),
    details: zod_1.z.unknown().optional(),
});
exports.ErrorResponseSchema = zod_1.z.object({
    error: exports.ErrorDetailSchema,
});
//# sourceMappingURL=error.js.map