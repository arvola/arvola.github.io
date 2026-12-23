import { getBlog } from "../blogs/registry.ts";
import { blogUrl } from "../blogs/routes.ts";
import { z } from "astro/zod";
import { listField, optionalField } from "../content/fields.ts";
import { contentFiles } from "../content/files.ts";
import { validateContent } from "../content/validate.ts";

export const compositionId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const piece = z.object({
    id: z.string().regex(compositionId),
    title: z.string().trim().min(1),
    catalogue: optionalField(z.string().trim()),
    tags: listField(z.string().trim()).transform((tags) => [...new Set(tags.filter(Boolean))]),
    notes: optionalField(z.string()),
    status: z.enum(["listed", "working", "learned"]).default("listed"),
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

export function compositionName(work: Composition) {
    return [work.title, work.catalogue].filter(Boolean).join(", ");
}

export function compositionUrl(id: string) {
    return blogUrl(getBlog("piano"), "repertoire") + "#" + id;
}
