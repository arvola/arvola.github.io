import CSL from "citeproc";
import style from "./chicago.csl?raw";
import locale from "./en-US.xml?raw";
import { decodeNote, type Citation, type Library } from "./model.ts";

export type ReferenceScope = "piano" | "repertoire";
export type ReferenceContent = { format: "html" | "markdown"; value: string };

function citationItem({ source, prefix, suffix, locator, label }: Citation) {
    const base = { id: source, prefix: prefix ? prefix + " " : "" };
    let location: string;
    if (label === "measure") location = (/[-–—,]/.test(locator) ? "mm. " : "m. ") + locator;
    else if (label === "movement") location = "mvt. " + locator;
    else if (label === "timestamp" || label === "custom") location = locator;
    else return { ...base, locator, label, suffix };
    return { ...base, suffix: locator ? ", " + location + (suffix ? " " + suffix : "") : suffix };
}

export function callout(number: number, anchorPrefix: ReferenceScope = "piano") {
    return `<sup class="note-ref" id="${anchorPrefix}-ref-${number}"><a href="#${anchorPrefix}-note-${number}" role="doc-noteref" aria-label="Note ${number}">${number}</a></sup>`;
}

export function formatNotes(
    payloads: string[],
    library: Library,
    render: (content: ReferenceContent) => string,
    anchorPrefix: ReferenceScope = "piano",
) {
    if (!payloads.length) return "";
    const notes: ReferenceContent[] = [];
    // citeproc can revise earlier notes for disambiguation. Its indexes skip prose-only notes.
    const positions: number[] = [];
    let engine: CSL.Engine | undefined;
    for (const [index, payload] of payloads.entries()) {
        try {
            const note = decodeNote(payload);
            if ("text" in note) {
                notes[index] = { format: "markdown", value: note.text };
                continue;
            }
            const sources = [note, ...note.additional];
            for (const { source } of sources) {
                if (!library.has(source))
                    throw new Error(`Unknown Zotero source "${source}". Check the shared Better CSL JSON export.`);
            }
            engine ??= new CSL.Engine(
                {
                    retrieveLocale: () => locale,
                    retrieveItem: (id) => structuredClone(library.get(String(id))!),
                    variableWrapper({ itemData, variableNames }, before, html, after) {
                        if (variableNames.some((name) => name === "title" || name === "title-short")) {
                            const { DOI, URL: url } = itemData;
                            const target = typeof DOI === "string" && DOI ? `https://doi.org/${DOI}` : url;
                            if (typeof target === "string" && /^https?:\/\//i.test(target) && URL.canParse(target)) {
                                const href = new URL(target).href.replaceAll("&", "&amp;");
                                html = `<a href="${href}">${html}</a>`;
                            }
                        }
                        return before + html + after;
                    },
                },
                style,
                "en-US",
            );
            positions.push(index);
            const changes = engine.appendCitationCluster({
                citationItems: sources.map(citationItem),
                properties: { noteIndex: index + 1 },
            });
            for (const [position, html] of changes) notes[positions[position]] = { format: "html", value: html };
        } catch (error) {
            throw new Error(`Note ${index + 1}: ${error instanceof Error ? error.message : error}`, { cause: error });
        }
    }
    const list = notes
        .map(
            (note, i) =>
                `<li id="${anchorPrefix}-note-${i + 1}">${render(note)} <a href="#${anchorPrefix}-ref-${i + 1}" role="doc-backlink" aria-label="Return to note ${i + 1} in text">↩</a></li>`,
        )
        .join("");
    const bibliography = engine?.makeBibliography();
    return (
        `<section class="post-notes" role="doc-endnotes" aria-label="Notes"><h2>Notes</h2><ol>${list}</ol></section>` +
        (bibliography
            ? `<section class="post-bibliography" role="doc-bibliography" aria-label="Bibliography"><h2>Bibliography</h2>${render({ format: "html", value: bibliography[1].join("") })}</section>`
            : "")
    );
}
