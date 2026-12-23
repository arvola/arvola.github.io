import { hastToHtml, markdownToHast, type HastNode } from "satteri";

const citationOpening = /^<span data-piano-citation="v1:[^"<>]+">$/;

export function renderRepertoireNotes(notes: string) {
    const tree = markdownToHast(notes, {
        features: { frontmatter: false, gfm: { footnotes: false }, smartPunctuation: true },
    });

    function clean(node: HastNode) {
        if (node.type !== "root" && node.type !== "element") return;
        node.children = node.children.filter((child, index, siblings) => {
            if (child.type !== "raw") return true;
            // Markdown parses the editor's empty citation span as two raw nodes.
            const closing = child.value === "</span>";
            const opening = closing ? siblings[index - 1] : child;
            const end = closing ? child : siblings[index + 1];
            return (
                opening?.type === "raw" &&
                citationOpening.test(opening.value) &&
                end?.type === "raw" &&
                end.value === "</span>"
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
