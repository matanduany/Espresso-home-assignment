import { z } from 'zod';
export declare const SORT_FIELDS: readonly ["createdAt", "site", "severity", "status"];
export declare const SORT_DIRS: readonly ["asc", "desc"];
export type SortField = (typeof SORT_FIELDS)[number];
export type SortDir = (typeof SORT_DIRS)[number];
export declare const ListIssuesQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    pageSize: z.ZodDefault<z.ZodNumber>;
} & {
    q: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<["open", "in_progress", "resolved"]>>;
    severity: z.ZodOptional<z.ZodEnum<["minor", "major", "critical"]>>;
    sortBy: z.ZodDefault<z.ZodOptional<z.ZodEnum<["createdAt", "site", "severity", "status"]>>>;
    sortDir: z.ZodDefault<z.ZodOptional<z.ZodEnum<["asc", "desc"]>>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    sortBy: "site" | "severity" | "status" | "createdAt";
    sortDir: "asc" | "desc";
    severity?: "minor" | "major" | "critical" | undefined;
    status?: "open" | "in_progress" | "resolved" | undefined;
    q?: string | undefined;
}, {
    severity?: "minor" | "major" | "critical" | undefined;
    status?: "open" | "in_progress" | "resolved" | undefined;
    page?: number | undefined;
    pageSize?: number | undefined;
    q?: string | undefined;
    sortBy?: "site" | "severity" | "status" | "createdAt" | undefined;
    sortDir?: "asc" | "desc" | undefined;
}>;
export type ListIssuesQuery = z.infer<typeof ListIssuesQuerySchema>;
//# sourceMappingURL=filters.d.ts.map