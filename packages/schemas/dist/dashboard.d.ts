import { z } from 'zod';
export declare const DashboardSummarySchema: z.ZodObject<{
    byStatus: z.ZodObject<{
        open: z.ZodNumber;
        in_progress: z.ZodNumber;
        resolved: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        open: number;
        in_progress: number;
        resolved: number;
    }, {
        open: number;
        in_progress: number;
        resolved: number;
    }>;
    bySeverity: z.ZodObject<{
        minor: z.ZodNumber;
        major: z.ZodNumber;
        critical: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        minor: number;
        major: number;
        critical: number;
    }, {
        minor: number;
        major: number;
        critical: number;
    }>;
}, "strip", z.ZodTypeAny, {
    byStatus: {
        open: number;
        in_progress: number;
        resolved: number;
    };
    bySeverity: {
        minor: number;
        major: number;
        critical: number;
    };
}, {
    byStatus: {
        open: number;
        in_progress: number;
        resolved: number;
    };
    bySeverity: {
        minor: number;
        major: number;
        critical: number;
    };
}>;
export type DashboardSummary = z.infer<typeof DashboardSummarySchema>;
//# sourceMappingURL=dashboard.d.ts.map