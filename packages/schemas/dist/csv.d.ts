import { z } from 'zod';
export declare const CsvRowSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodString;
    site: z.ZodOptional<z.ZodString>;
    severity: z.ZodEnum<["minor", "major", "critical"]>;
    status: z.ZodDefault<z.ZodEnum<["open", "in_progress", "resolved"]>>;
    createdAt: z.ZodOptional<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    title: string;
    description: string;
    severity: "minor" | "major" | "critical";
    status: "open" | "in_progress" | "resolved";
    site?: string | undefined;
    createdAt?: Date | undefined;
}, {
    title: string;
    description: string;
    severity: "minor" | "major" | "critical";
    site?: string | undefined;
    status?: "open" | "in_progress" | "resolved" | undefined;
    createdAt?: Date | undefined;
}>;
export type CsvRow = z.infer<typeof CsvRowSchema>;
export declare const CsvRowErrorSchema: z.ZodObject<{
    row: z.ZodNumber;
    field: z.ZodOptional<z.ZodString>;
    message: z.ZodString;
}, "strip", z.ZodTypeAny, {
    message: string;
    row: number;
    field?: string | undefined;
}, {
    message: string;
    row: number;
    field?: string | undefined;
}>;
export type CsvRowError = z.infer<typeof CsvRowErrorSchema>;
export declare const CsvImportResultSchema: z.ZodObject<{
    inserted: z.ZodNumber;
    skipped: z.ZodNumber;
    errors: z.ZodArray<z.ZodObject<{
        row: z.ZodNumber;
        field: z.ZodOptional<z.ZodString>;
        message: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        message: string;
        row: number;
        field?: string | undefined;
    }, {
        message: string;
        row: number;
        field?: string | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    inserted: number;
    skipped: number;
    errors: {
        message: string;
        row: number;
        field?: string | undefined;
    }[];
}, {
    inserted: number;
    skipped: number;
    errors: {
        message: string;
        row: number;
        field?: string | undefined;
    }[];
}>;
export type CsvImportResult = z.infer<typeof CsvImportResultSchema>;
//# sourceMappingURL=csv.d.ts.map