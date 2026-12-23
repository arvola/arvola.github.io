import { replaceMarkers } from "../markers.ts";
import { markdownToHtml, htmlToHast, hastToHtml, type HastNode } from "satteri";
import { callout, formatNotes, type ReferenceScope, type ReferenceContent } from "./format.ts";
import type { Library } from "./model.ts";

// The same Sätteri engine Astro uses, confined to the build. Strip raw HTML
// and unsafe links from both Markdown output and imported citation markup.
function renderContent({ format, value }: ReferenceContent) {
    const html =
        format === "markdown" ? markdownToHtml(value, { features: { gfm: true, smartPunctuation: true } }).html : value;
    const root = htmlToHast(html.trim(), { fragment: true });
    function clean(parent: HastNode) {
        if (parent.type !== "root" && parent.type !== "element") return;
        parent.children = parent.children.filter((node) => {
            if (node.type !== "element") return node.type === "text";
            if (
                !["p", "a", "i", "em", "b", "strong", "sup", "sub", "span", "code", "br", "del", "div"].includes(
                    node.tagName,
                )
            )
                return false;
            const { href, className } = node.properties;
            node.properties = {};
            if (node.tagName === "a" && typeof href === "string" && /^https?:\/\//i.test(href))
                node.properties.href = href;
            if (node.tagName === "div" && Array.isArray(className) && className.includes("csl-entry"))
                node.properties.className = ["csl-entry"];
            clean(node);
            return true;
        });
    }
    clean(root);
    if (root.type === "root" && root.children.length === 1) {
        const child = root.children[0];
        if (child.type === "element" && child.tagName === "p") return hastToHtml(child.children);
    }
    return hastToHtml(root).trim();
}

export function renderReferenceSections(
    sections: string[],
    library: Library,
    context: string,
    anchorPrefix: ReferenceScope = "piano",
) {
    const payloads: string[] = [];
    const bodies = sections.map((html) =>
        replaceMarkers(html, ["citation", "note"], (payload) => callout(payloads.push(payload), anchorPrefix)),
    );
    try {
        return { bodies, endnotes: formatNotes(payloads, library, renderContent, anchorPrefix) };
    } catch (error) {
        throw new Error(`${context}: ${error instanceof Error ? error.message : error}`, { cause: error });
    }
}

export function renderReferences(html: string, library: Library, context: string) {
    const {
        bodies: [body],
        endnotes,
    } = renderReferenceSections([html], library, context);
    return body + endnotes;
}
