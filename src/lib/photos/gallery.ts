import { type Photo, figurePattern, readFigures, writeFigure } from "./figure.ts";

export function writeGallery({ items = [] }: { items?: Partial<Photo>[] }): string {
    const body = items.map(writeFigure).filter(Boolean).join("\n");
    return body ? '<div class="gallery">\n' + body + "\n</div>" : "";
}

// Require the whole gallery to consist of editable figures so importing cannot discard other HTML.
const figureSource = figurePattern.source.slice(1, -1);
export const galleryPattern = new RegExp(
    '^<div class="gallery">\\r?\\n(' + figureSource + "(?:\\r?\\n" + figureSource + ")*)\\r?\\n</div>$",
    "m",
);

export function readGallery([, body]: RegExpMatchArray) {
    return { items: readFigures(body) };
}
