import { z } from "astro/zod";
import { listField, optionalField } from "../content/fields.ts";
import { contentFiles } from "../content/files.ts";
import { validateContent } from "../content/validate.ts";

export const compositionId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const statuses = ["listed", "working", "learned"] as const;

export function normalizeTags(tags?: readonly string[]) {
    return [...new Set(tags?.map((tag) => tag.trim()).filter(Boolean))];
}

const piece = z.object({
    id: z.string().regex(compositionId),
    title: z.string().trim().min(1),
    catalogue: optionalField(z.string().trim()),
    tags: listField(z.string()).transform(normalizeTags),
    notes: optionalField(z.string()),
    status: z.enum(statuses).default("listed"),
});
export type Composition = z.infer<typeof piece>;

const RepertoireSchema = z.object({ works: listField(piece) });

export function readRepertoire(input: unknown) {
    const works = new Map<string, Composition>();
    for (const work of validateContent(RepertoireSchema, input, contentFiles.repertoire).works) {
        if (works.has(work.id)) throw new Error(`${contentFiles.repertoire}: Duplicate composition ID "${work.id}".`);
        works.set(work.id, work);
    }
    return works;
}
