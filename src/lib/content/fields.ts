import { z } from "astro/zod";

// Sveltia can serialize a cleared field as null, an empty string or an absent key.
function blankAsMissing(value: unknown) {
    return value === "" || value === null ? undefined : value;
}

export function optionalField<T extends z.ZodType>(schema: T) {
    return z.preprocess(blankAsMissing, schema.optional());
}

export function listField<T extends z.ZodType>(item: T) {
    return z.preprocess(blankAsMissing, z.array(item).default([]));
}
