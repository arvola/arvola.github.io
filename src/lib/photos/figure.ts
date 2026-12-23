export interface Photo {
    src: string;
    alt: string;
    caption?: string;
}

// Match only the figures this editor can represent. The blank lines let Astro process the image.
export const figurePattern =
    /^<figure>\r?\n\r?\n!\[((?:\\.|[^\]\\\r\n])*)\]\((<(?:\\.|[^>\\\r\n])*?>|(?:\\.|[^()\\\s])+)\)\r?\n\r?\n(?:<figcaption>([^\r\n]*?)<\/figcaption>\r?\n)?<\/figure>$/m;

const htmlEntities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as const;

function escapeHtml(value: string): string {
    return value.replace(/[&<>"]/g, (char) => htmlEntities[char as keyof typeof htmlEntities]);
}

function unescapeHtml(value: string): string {
    return value
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");
}

function unescapeMarkdown(value: string): string {
    return value.replace(/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_{}|~\x60])/g, "$1");
}

export function readFigure(match: RegExpMatchArray): Photo {
    const [, alt, destination, caption = ""] = match;
    const src = destination.startsWith("<") ? destination.slice(1, -1) : destination;
    return { src: unescapeMarkdown(src), alt: unescapeMarkdown(alt), caption: unescapeHtml(caption) };
}

function captionHtml(caption?: string): string {
    return caption ? "<figcaption>" + escapeHtml(caption) + "</figcaption>\n" : "";
}

export function singleLineAlt(alt: string): string {
    return alt.replace(/[ \t]*[\r\n][ \t\r\n]*/g, " ");
}

export function writeFigure({ src, alt = "", caption }: Partial<Photo>): string {
    if (!src) return "";

    const description = singleLineAlt(alt).replace(/[\\[\]!"&<>*_\x60~]/g, "\\$&");
    const path = src.replace(/[\\<>()&]/g, "\\$&");
    const destination = /\s/.test(path) ? "<" + path + ">" : path;

    return "<figure>\n\n![" + description + "](" + destination + ")\n\n" + captionHtml(caption) + "</figure>";
}

export function readFigures(markdown: string) {
    return Array.from(markdown.matchAll(new RegExp(figurePattern, "gm")), readFigure);
}
