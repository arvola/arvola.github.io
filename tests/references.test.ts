import { markdownToHtml } from "satteri";
import { compositionComponent } from "../src/admin/components/composition.ts";
import { renderMentions } from "../src/lib/piano/composition-mentions.ts";
import { describe, expect, it } from "vitest";
import { marker } from "../src/lib/piano/markers.ts";
import { readLibrary, sourceOptions } from "../src/lib/piano/references/model.ts";
import { renderReferences } from "../src/lib/piano/references/publish.ts";
import { citationComponent, noteComponent } from "../src/admin/components/references.ts";
import { blogCollection } from "../src/admin/config.ts";
import { BLOGS } from "../src/lib/blogs/registry.ts";
import { renderCatalogueNotes, renderRepertoireNotes } from "../src/lib/piano/repertoire-notes.ts";

const book = {
    id: "bio",
    type: "book",
    title: "A Biography",
    author: [{ family: "Zimmer", given: "Anna" }],
    issued: { "date-parts": [[1985]] },
};
const library = readLibrary([
    book,
    {
        id: "score",
        type: "musical_score",
        title: "Sonata",
        author: [{ family: "Chopin", given: "Frédéric" }],
        editor: [{ family: "Smith", given: "John" }],
    },
    { id: "audio", type: "song", title: "Nocturne", author: [{ literal: "A Quartet" }] },
    { id: "paper", type: "article-journal", title: "Trills", "container-title": "Piano Journal" },
]);
const cite = (value: object) => marker("citation", value);
const prose = (text: string) => marker("note", { text });
const render = (body: string) => renderReferences(body, library, "demo");

describe("piano references", () => {
    it("publishes a mixed article from editor blocks and leaves code examples literal", () => {
        const work = compositionComponent.toBlock({ work: "chopin-op28-4", display: "short" });
        const first = citationComponent.toBlock({ source: "bio", locator: "8" });
        const second = noteComponent.toBlock({ text: "A *detail*." });
        const markdown = "See " + work + "." + first + second + "\n\nExample: `" + first + "`";
        const article = renderMentions(markdownToHtml(markdown).html);
        expect(article.ids).toEqual(["chopin-op28-4"]);
        const html = render(article.html);
        expect(html).toContain('<a href="/piano/repertoire/#chopin-op28-4">Prelude in E minor</a>');
        expect(html.match(/role="doc-noteref"/g)).toHaveLength(2);
        expect(html).toContain('id="piano-note-1">Anna Zimmer');
        expect(html).toContain('id="piano-note-2">A <em>detail</em>.');
        expect(html).toContain("<code>&lt;span data-piano-citation");
    });

    it("reads saved v1 markers without rewriting them and ignores other versions", () => {
        const saved = '<span data-piano-citation="v1:%7B%22source%22%3A%22bio%22%7D"></span>';
        const next = saved.replace("v1:", "v2:");
        expect(citationComponent.toBlock({ source: "bio" })).toBe(saved);
        expect(render(saved)).toContain('id="piano-ref-1"');
        expect(render(next)).toBe(next);
        expect(citationComponent.pattern.test(next)).toBe(false);
        expect(noteComponent.pattern.test(saved)).toBe(false);
        expect(compositionComponent.pattern.test(saved)).toBe(false);
    });

    it("keeps only intact citation spans in repertoire markdown", () => {
        const citation = citationComponent.toBlock({ source: "bio" });
        const broken = citation.replace("</span>", "intervening text</span>");
        const notes = renderRepertoireNotes("Title" + broken + prose("prose") + citation);
        expect(notes).toContain("intervening text");
        expect(notes.match(/data-piano-/g)).toHaveLength(1);
        expect(notes).toContain(citation);
    });

    it("locates malformed payloads in a numbered article", () => {
        const malformed = '<span data-piano-note="v1:%7B"></span>';
        expect(() => render(prose("ok") + malformed)).toThrow(/demo: Note 2/);
    });

    it("uses Better CSL JSON citation keys in the picker and rendered notes", () => {
        const exported = { ...book, id: 42, "citation-key": "zimmerBiography1985" };
        const sources = readLibrary([exported]);
        expect(sourceOptions(sources)).toEqual([
            { label: "Zimmer, Anna · A Biography · 1985 · zimmerBiography1985", value: "zimmerBiography1985" },
        ]);
        expect(renderReferences(cite({ source: "zimmerBiography1985" }), sources, "demo")).toContain(
            "Anna Zimmer, <i>A Biography</i> (1985)",
        );
        expect(() => readLibrary([exported, { ...exported, id: 43 }])).toThrow(/Duplicate.*zimmerBiography1985/);
    });

    it("links authorless web titles in notes and the bibliography", () => {
        const sources = readLibrary([
            { id: "web", type: "webpage", title: "Piano Studies", URL: "https://example.org/studies" },
        ]);
        const html = renderReferences(cite({ source: "web" }), sources, "demo");
        expect(html.match(/<a href="https:\/\/example.org\/studies">“Piano Studies.”<\/a>/g)).toHaveLength(2);
    });
    it("links titles in full notes, shortened notes and the bibliography", () => {
        const sources = readLibrary([{ ...book, URL: "https://example.org/book" }]);
        const html = renderReferences(cite({ source: "bio" }).repeat(2), sources, "demo");
        expect(html.match(/<a href="https:\/\/example.org\/book">(?:<i>)?A Biography(?:<\/i>)?<\/a>/g)).toHaveLength(3);
        expect(html.match(/example.org/g)).toHaveLength(3);
    });

    it("configures post dialogs and round trips Unicode, punctuation and nested data", () => {
        for (const blog of BLOGS) {
            const body = blogCollection(blog).fields?.find((field) => field.name === "body");
            expect(body).toMatchObject({
                editor_components:
                    blog.id === "piano"
                        ? ["figure", "gallery", "citation", "note", "composition"]
                        : ["figure", "gallery"],
            });
        }
        for (const [editor, data] of [
            [citationComponent, { source: "bio", additional: [{ source: "score", locator: "4–6", label: "measure" }] }],
            [noteComponent, { text: 'Étude "1" & <b>2</b>\n100%' }],
        ] as const) {
            const markup = editor.toBlock(data);
            expect(editor.fromBlock!(editor.pattern.exec("Here." + markup + " Next.")!)).toEqual(data);
        }
        const options = sourceOptions(library);
        expect(options.find((o) => o.value === "bio")?.label).toContain("Zimmer, Anna · A Biography · 1985");
        expect(options.find((o) => o.value === "paper")?.label).toBe("Trills · Piano Journal · paper");
    });

    it("shares numbered notes and a deduplicated bibliography across repertoire entries", () => {
        const citation = cite({ source: "bio", locator: "23" });
        const notes = "An *alternate title*." + citation + "\n\n" + "`" + citation + "`";
        const { bodies, endnotes } = renderCatalogueNotes(
            [{ notes }, {}, { notes: citationComponent.toBlock({ source: "bio", locator: "45" }) }],
            library,
        );
        expect(bodies[0]).toContain("<em>alternate title</em>");
        expect(bodies[1]).toBe("");
        for (const [index, html] of [bodies[0], bodies[2]].entries()) {
            const number = index + 1;
            expect(html).toContain(`id="repertoire-ref-${number}"`);
            expect(html).toContain(`href="#repertoire-note-${number}"`);
            expect(html).not.toContain("Bibliography");
            expect(html.match(/role="doc-noteref"/g)).toHaveLength(1);
            expect(endnotes).toContain(`id="repertoire-note-${number}"`);
            expect(endnotes).toContain(`href="#repertoire-ref-${number}"`);
        }
        expect(endnotes).toContain("Anna Zimmer, <i>A Biography</i> (1985), 23.");
        expect(endnotes).toContain("Zimmer, <i>A Biography</i>, 45.");
        expect(endnotes.match(/role="doc-endnotes"/g)).toHaveLength(1);
        expect(endnotes.match(/csl-entry/g)).toHaveLength(1);
    });

    it("numbers in order and shortens repeats while listing cited works only once", () => {
        const html = render(
            cite({ source: "bio", locator: "23" }) + prose("An *aside*.") + cite({ source: "bio", locator: "45" }),
        );
        expect(html).toContain('href="#piano-note-3"');
        expect(html).toContain('href="#piano-ref-2"');
        expect(html).toContain("Anna Zimmer, <i>A Biography</i> (1985), 23.");
        expect(html).toContain('id="piano-note-3">Zimmer, <i>A Biography</i>, 45.');
        expect(html).toContain("<em>aside</em>");
        expect(html.match(/csl-entry/g)).toHaveLength(1);
        expect(html).not.toContain("Sonata");
    });

    it("handles multi-source notes, music locators and a sorted bibliography", () => {
        const html = render(
            cite({
                source: "bio",
                prefix: "See also",
                additional: [
                    { source: "score", label: "measure", locator: "17–24" },
                    { source: "audio", label: "timestamp", locator: "02:48" },
                    { source: "paper", label: "custom", locator: "fig. A" },
                ],
            }),
        );
        for (const text of ["See also", "Frédéric", "Smith", "mm. 17–24", "02:48", "fig. A", "Piano Journal"])
            expect(html).toContain(text);
        const bib = html.split("Bibliography</h2>")[1];
        expect(bib.indexOf("Chopin")).toBeLessThan(bib.indexOf("Zimmer"));
        expect(bib.match(/csl-entry/g)).toHaveLength(4);
    });

    it("keeps plain posts unchanged and sanitizes prose-only notes", () => {
        expect(render("<p>Hello</p>")).toBe("<p>Hello</p>");
        const html = render(prose("**Hello** <script>alert(1)</script> [link](javascript:evil)"));
        expect(html).toContain("<strong>Hello</strong>");
        expect(html).not.toMatch(/Bibliography|script|alert/);
    });

    it("publishes inline formatting from Sveltia's rich-text note field", () => {
        expect(noteComponent.fields[0]).toMatchObject({ widget: "richtext", multiline: false, editor_components: [] });
        const html = render(prose("**Bold**, _italic_, ~~deleted~~ and [a link](https://example.org/)."));
        expect(html).toContain(
            '<strong>Bold</strong>, <em>italic</em>, <del>deleted</del> and <a href="https://example.org/">a link</a>.',
        );
        expect(html).not.toContain("<p>");
    });

    it("reports broken libraries and missing sources", () => {
        expect(() => readLibrary([book, book])).toThrow(/Duplicate.*bio/);
        expect(() => readLibrary([{ type: "book" }])).toThrow();
        expect(() => render(cite({ source: "lost" }))).toThrow(/demo.*Note 1.*lost/);
    });
});
