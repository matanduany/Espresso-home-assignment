"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardSummarySchema = void 0;
const zod_1 = require("zod");
exports.DashboardSummarySchema = zod_1.z.object({
    byStatus: zod_1.z.object({
        open: zod_1.z.number().int(),
        in_progress: zod_1.z.number().int(),
        resolved: zod_1.z.number().int(),
    }),
    bySeverity: zod_1.z.object({
        minor: zod_1.z.number().int(),
        major: zod_1.z.number().int(),
        critical: zod_1.z.number().int(),
    }),
});
//# sourceMappingURL=dashboard.js.map