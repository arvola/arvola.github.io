import { hastToHtml, markdownToHast, type HastNode } from "satteri";
import { isCitationPair } from "./markers.ts";
import type { Composition } from "./repertoire.ts";
import type { Library } from "./references/model.ts";
import { renderReferenceSections } from "./references/publish.ts";

// Preserve empty positions so each rendered note stays aligned with its work.
export function renderCatalogueNotes(works: readonly Pick<Composition, "notes">[], library: Library) {
    const sections = works.map(({ notes }) => (notes?.trim() ? renderRepertoireNotes(notes) : ""));
    return renderReferenceSections(sections, library, "Piano repertoire", "repertoire");
}

export function renderRepertoireNotes(notes: string) {
    const tree = markdownToHast(notes, {
        features: { frontmatter: false, gfm: { footnotes: false }, smartPunctuation: true },
    });

    function clean(node: HastNode) {
        if (node.type !== "root" && node.type !== "element") return;
        node.children = node.children.filter((child, index, siblings) => {
            if (child.type !== "raw") return true;
            // Markdown parses the editor's empty citation span as two raw nodes.
            const previous = siblings[index - 1];
            const next = siblings[index + 1];
            return (
                (next?.type === "raw" && isCitationPair(child.value, next.value)) ||
                (previous?.type === "raw" && isCitationPair(previous.value, child.value))
            );
        });
        if (node.type === "element") {
            for (const attribute of ["href", "src"]) {
                const value = node.properties[attribute];
                if (typeof value !== "string") continue;
                const url = URL.parse(value, "https://arvola.com");
                const protocols = attribute === "href" ? ["http:", "https:", "mailto:"] : ["http:", "https:"];
                if (!url || !protocols.includes(url.protocol)) delete node.properties[attribute];
            }
        }
        node.children.forEach(clean);
    }

    clean(tree);
    return hastToHtml(tree).trim();
}
