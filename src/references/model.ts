import { validateContent } from "../lib/content/validate.ts";
import { z } from "astro/zod";

const author = z.looseObject({
    family: z.string().optional(),
    literal: z.string().optional(),
    given: z.string().optional(),
});
const item = z.looseObject({
    id: z.union([z.string().trim().min(1), z.number()]).transform(String),
    "citation-key": z.string().trim().min(1).optional(),
    type: z.string().trim().min(1),
    title: z.string().optional(),
    author: z.array(author).optional(),
    editor: z.array(author).optional(),
    issued: z.looseObject({ "date-parts": z.array(z.array(z.union([z.string(), z.number()]))).optional() }).optional(),
});
export type Library = Map<string, z.infer<typeof item>>;

export function readLibrary(data: unknown, file = "Zotero library"): Library {
    const library: Library = new Map();
    for (const source of validateContent(z.array(item), data, file)) {
        const id = source["citation-key"] ?? source.id;
        if (library.has(id)) throw new Error(`${file}: Duplicate Zotero source ID "${id}".`);
        library.set(id, { ...source, id });
    }
    return library;
}

export function sourceOptions(library: Library) {
    return Array.from(library.values(), (source) => {
        const names = (source.author ?? source.editor ?? []).map(
            (a) => a.literal || [a.family, a.given].filter(Boolean).join(", "),
        );
        const year = source.issued?.["date-parts"]?.[0]?.[0];
        const container = source["container-title"];
        const containerTitle = typeof container === "string" ? container.trim() : "";
        const label = [names.join("; "), source.title, containerTitle, year, source.id].filter(Boolean).join(" · ");
        return { label, value: source.id };
    }).sort((a, b) => a.label.localeCompare(b.label, "en"));
}

export const labels = ["page", "chapter", "section", "volume", "measure", "movement", "timestamp", "custom"] as const;
const optional = z
    .string()
    .trim()
    .nullish()
    .transform((v) => v || "");
const citation = z.object({
    source: z.string().trim().min(1),
    label: z.enum(labels).default("page"),
    locator: optional,
    prefix: optional,
    suffix: optional,
});
const note = z.union([
    citation.extend({
        additional: z
            .array(citation)
            .nullish()
            .transform((v) => v ?? []),
    }),
    z.object({ text: z.string().trim().min(1) }),
]);
export type Note = z.infer<typeof note>;
export type Citation = z.infer<typeof citation>;

// One line, even with Markdown, quotes and line breaks in a note.
export function marker(kind: "citation" | "note" | "composition", value: object) {
    return `<span data-piano-${kind}="v1:${encodeURIComponent(JSON.stringify(value))}"></span>`;
}

export function decodeNote(payload: string): Note {
    return note.parse(JSON.parse(decodeURIComponent(payload)));
}
