import { z } from "astro/zod";
import data from "../content/blogs/piano/repertoire.json";

export const compositionId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const piece = z.object({
    id: z.string().regex(compositionId),
    title: z.string().trim().min(1),
    catalogue: z.string().trim().nullish(),
    tags: z.array(z.string().trim()).nullish().transform(tags => [...new Set(tags?.filter(Boolean))]),
    notes: z.string().nullish(),
    status: z.enum(["listed", "working", "learned"]).default("listed"),
});
export type Composition = z.infer<typeof piece>;

export function readRepertoire(input: unknown) {
    const works = new Map<string, Composition>();
    for (const work of z.array(piece).parse(input ?? [])) {
        if (works.has(work.id)) throw new Error(`Duplicate composition ID "${work.id}".`);
        works.set(work.id, work);
    }
    return works;
}

export const repertoire = readRepertoire(data.works);

export function compositionName(work: Composition) {
    return [work.title, work.catalogue].filter(Boolean).join(", ");
}
