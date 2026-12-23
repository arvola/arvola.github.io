import type { z } from "astro/zod";
import { parse } from "yaml";
import { validateContent } from "./validate.ts";

export function parseYaml<T extends z.ZodType>(schema: T, source: string, file: string) {
    let data: unknown;
    try {
        data = parse(source);
    } catch (error) {
        throw new Error(`${file} is not valid YAML: ${error instanceof Error ? error.message : error}`, {
            cause: error,
        });
    }
    return validateContent(schema, data, file);
}
