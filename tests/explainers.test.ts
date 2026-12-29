import { markdownToHtml } from "satteri";
import { describe, expect, it } from "vitest";
import { explainerComponent } from "../src/admin/piano/explainer.ts";
import { readExplainers } from "../src/lib/piano/explainers.ts";
import { marker } from "../src/lib/piano/markers.ts";
import { renderReferences } from "../src/lib/piano/references/publish.ts";

const etude = { id: "etude", term: "Étude", explanation: "A *study*." };
const rubato = { id: "rubato", term: "Tempo rubato", explanation: "Flexible **timing**." };
const library = readExplainers({ terms: [rubato, etude] });
const render = (markdown: string, terms = library) =>
    renderReferences(markdownToHtml(markdown).html, new Map(), 'Piano article "test"', terms);
const mention = (term: string, custom?: string) => explainerComponent.toBlock({ term, custom });

describe("piano explainers", () => {
    it("accepts an empty library and reports duplicate IDs and invalid entries", () => {
        expect(readExplainers({ terms: null }).size).toBe(0);
        expect(() => readExplainers({ terms: [etude, etude] })).toThrow(/explainers.json.*Duplicate.*etude/);
        for (const invalid of [{ id: "E#" }, { term: " " }, { explanation: "" }]) {
            expect(() => readExplainers({ terms: [{ ...etude, ...invalid }] })).toThrow(/explainers.json/);
        }
    });

    it("round trips only the term ID and optional display wording in a v1 marker", () => {
        const data = { term: "etude", custom: 'two "études" & more' };
        const markup = explainerComponent.toBlock(data);
        expect(markup).toContain('data-piano-explainer="v1:');
        expect(explainerComponent.fromBlock(explainerComponent.pattern.exec(markup)!)).toEqual(data);
        expect(explainerComponent.pattern.test(marker("note", { text: "Hello" }))).toBe(false);
    });

    it("leaves unmarked terms and examples alone and renders only the chosen occurrence", () => {
        const example = "`" + mention("etude") + "`";
        expect(render("Étude " + example)).not.toMatch(/term-ref|Glossary/);
        const html = render("Étude, " + mention("etude", "two études") + ", étude.");
        expect(html).toContain(
            'Étude, <a class="term-ref" id="piano-term-ref-1" href="#piano-glossary-etude">two études</a>, étude.',
        );
        expect(html).toContain("A <em>study</em>.");
        expect(html).not.toContain("Tempo rubato");
    });

    it("sorts unique entries, links to first occurrences and keeps notes numbered independently", () => {
        const note = marker("note", { text: "Aside" });
        const html = render(
            [mention("rubato"), note, mention("etude", "  "), mention("rubato", "rubato"), note].join(" "),
        );
        expect(html).toContain('href="#piano-glossary-etude">Étude</a>');
        expect(html).toContain('id="piano-term-ref-3" href="#piano-glossary-rubato">rubato</a>');
        expect(html.match(/id="piano-glossary-rubato"/g)).toHaveLength(1);
        expect(html.indexOf('id="piano-glossary-etude"')).toBeLessThan(html.indexOf('id="piano-glossary-rubato"'));
        expect(html).toContain('href="#piano-term-ref-1"');
        expect(html).toContain('href="#piano-term-ref-2"');
        expect(html).not.toContain('href="#piano-term-ref-3"');
        expect(html.indexOf("Glossary</h2>")).toBeLessThan(html.indexOf("Notes</h2>"));
        expect(html.match(/role="doc-noteref"/g)).toHaveLength(2);
        expect(html).toContain('id="piano-note-2">Aside');
    });

    it("updates reused definitions, escapes labels and sanitizes formatted explanations", () => {
        const explanation =
            "An *example* with ~~text~~ and `code`.\n\n- [Link](https://example.org/)\n- **Bold**\n\n<script>alert(1)</script>\n\n[bad](javascript:evil)";
        const revised = readExplainers({ terms: [{ ...etude, term: 'A "B" & <C>', explanation }] });
        const html = render(mention("etude", "<img> & more"), revised);
        expect(html).toContain("&lt;img&gt; &amp; more");
        const label = "A &quot;B&quot; &amp; &lt;C&gt;";
        expect(html).toContain(`<dt><span>${label}</span>`);
        expect(html).toContain(`aria-label="Return to first occurrence of ${label}"`);
        expect(html).toContain("<em>example</em> with <del>text</del> and <code>code</code>");
        expect(html).toContain("<ul>");
        expect(html).toContain('<a href="https://example.org/">Link</a>');
        expect(html).toContain("<strong>Bold</strong>");
        expect(html).not.toMatch(/script|alert|evil|<img>|study/);
    });

    it("identifies the article when an explainer is missing or malformed", () => {
        expect(() => render(mention("lost"))).toThrow(/article "test".*Unknown explainer "lost"/);
        expect(() => render('<span data-piano-explainer="v1:%7B"></span>')).toThrow(/article "test".*Explainer/);
    });
});
