import { z } from 'zod';
export declare const IssueSchema: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    description: z.ZodString;
    site: z.ZodNullable<z.ZodString>;
    severity: z.ZodEnum<["minor", "major", "critical"]>;
    status: z.ZodEnum<["open", "in_progress", "resolved"]>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
    deletedAt: z.ZodNullable<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    title: string;
    description: string;
    site: string | null;
    severity: "minor" | "major" | "critical";
    status: "open" | "in_progress" | "resolved";
    createdAt: string;
    id: string;
    updatedAt: string;
    deletedAt: string | null;
}, {
    title: string;
    description: string;
    site: string | null;
    severity: "minor" | "major" | "critical";
    status: "open" | "in_progress" | "resolved";
    createdAt: string;
    id: string;
    updatedAt: string;
    deletedAt: string | null;
}>;
export type Issue = z.infer<typeof IssueSchema>;
export declare const CreateIssueSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodString;
    site: z.ZodOptional<z.ZodString>;
    severity: z.ZodDefault<z.ZodEnum<["minor", "major", "critical"]>>;
    status: z.ZodDefault<z.ZodEnum<["open", "in_progress", "resolved"]>>;
}, "strip", z.ZodTypeAny, {
    title: string;
    description: string;
    severity: "minor" | "major" | "critical";
    status: "open" | "in_progress" | "resolved";
    site?: string | undefined;
}, {
    title: string;
    description: string;
    site?: string | undefined;
    severity?: "minor" | "major" | "critical" | undefined;
    status?: "open" | "in_progress" | "resolved" | undefined;
}>;
export type CreateIssue = z.infer<typeof CreateIssueSchema>;
export declare const UpdateIssueSchema: z.ZodEffects<z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    site: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    severity: z.ZodOptional<z.ZodDefault<z.ZodEnum<["minor", "major", "critical"]>>>;
    status: z.ZodOptional<z.ZodDefault<z.ZodEnum<["open", "in_progress", "resolved"]>>>;
}, "strip", z.ZodTypeAny, {
    title?: string | undefined;
    description?: string | undefined;
    site?: string | undefined;
    severity?: "minor" | "major" | "critical" | undefined;
    status?: "open" | "in_progress" | "resolved" | undefined;
}, {
    title?: string | undefined;
    description?: string | undefined;
    site?: string | undefined;
    severity?: "minor" | "major" | "critical" | undefined;
    status?: "open" | "in_progress" | "resolved" | undefined;
}>, {
    title?: string | undefined;
    description?: string | undefined;
    site?: string | undefined;
    severity?: "minor" | "major" | "critical" | undefined;
    status?: "open" | "in_progress" | "resolved" | undefined;
}, {
    title?: string | undefined;
    description?: string | undefined;
    site?: string | undefined;
    severity?: "minor" | "major" | "critical" | undefined;
    status?: "open" | "in_progress" | "resolved" | undefined;
}>;
export type UpdateIssue = z.infer<typeof UpdateIssueSchema>;
export declare const IssueIdParamSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
//# sourceMappingURL=issue.d.ts.map