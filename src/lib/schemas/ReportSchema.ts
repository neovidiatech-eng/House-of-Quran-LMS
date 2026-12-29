import z from "zod";

type TFunc = (key: string, options?: any) => string;
export const createReportSchema = (t: TFunc) => z.object({

    studentId: z.string().min(3, t("validation.required")),
    rating: z.number().min(1, t("validation.required")),
    comment: z.string().optional()
})
export type CreateReport = z.infer<ReturnType<typeof createReportSchema>>;
