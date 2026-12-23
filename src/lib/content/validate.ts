import type { z } from "astro/zod";

export function validateContent<T extends z.ZodType>(schema: T, input: unknown, file: string): z.output<T> {
    const result = schema.safeParse(input);
    if (result.success) return result.data;
    const issues = result.error.issues
        .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
        .join("\n");
    throw new Error(`${file} does not match the schema:\n${issues}`, { cause: result.error });
}

export function parseJson(source: string, file: string): unknown {
    try {
        return JSON.parse(source.replace(/^\uFEFF/, ""));
    } catch (error) {
        throw new Error(`${file} is not valid JSON: ${error instanceof Error ? error.message : error}`, {
            cause: error,
        });
    }
}
