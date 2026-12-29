import { z } from "astro/zod";
import { escape as escapeHtml } from "html-escaper";
import { listField, optionalField } from "../content/fields.ts";
import { contentFiles } from "../content/files.ts";
import { validateContent } from "../content/validate.ts";
import { decodePayload } from "./markers.ts";
import type { ReferenceContent } from "./references/format.ts";

export const termId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const explainer = z.object({
    id: z.string().regex(termId),
    term: z.string().trim().min(1),
    explanation: z.string().trim().min(1),
});
const mention = z.object({ term: z.string().regex(termId), custom: optionalField(z.string().trim()) });
type Explainer = z.infer<typeof explainer>;

export function readExplainers(input: unknown) {
    const schema = z.object({ terms: listField(explainer) });
    const entries = new Map<string, Explainer>();
    for (const entry of validateContent(schema, input, contentFiles.explainers).terms) {
        if (entries.has(entry.id)) throw new Error(`${contentFiles.explainers}: Duplicate explainer ID "${entry.id}".`);
        entries.set(entry.id, entry);
    }
    return entries;
}

// One instance per article, shared by the published page and the CMS preview.
export function createGlossary(library: ReadonlyMap<string, Explainer>) {
    const firstUse = new Map<Explainer, number>();
    let count = 0;

    function link(payload: string) {
        const { term, custom } = mention.parse(decodePayload(payload));
        const entry = library.get(term);
        if (!entry) throw new Error(`Unknown explainer "${term}". Check Piano settings → Explainers.`);
        count++;
        if (!firstUse.has(entry)) firstUse.set(entry, count);
        return `<a class="term-ref" id="piano-term-ref-${count}" href="#piano-glossary-${term}">${escapeHtml(custom || entry.term)}</a>`;
    }

    function render(renderContent: (content: ReferenceContent) => string) {
        if (!firstUse.size) return "";
        const definitions = [...firstUse]
            .sort(([a], [b]) => a.term.localeCompare(b.term, "en"))
            .map(([entry, index]) => {
                const term = escapeHtml(entry.term);
                const body = renderContent({ format: "markdown", value: entry.explanation });
                return (
                    `<div id="piano-glossary-${entry.id}"><dt><span>${term}</span> ` +
                    `<a href="#piano-term-ref-${index}" role="doc-backlink" aria-label="Return to first occurrence of ${term}">↩</a></dt>` +
                    `<dd>${body}</dd></div>`
                );
            })
            .join("");
        return `<section class="post-glossary" aria-label="Glossary"><h2>Glossary</h2><dl>${definitions}</dl></section>`;
    }

    return { link, render };
}
