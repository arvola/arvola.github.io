import type { EditorComponentDefinition } from "@sveltia/cms";
import { figurePattern, type Photo, photoFields, previewFigure, readFigure, writeFigure } from "./figure.ts";

function galleryBlock(figures: string[]): string {
    const body = figures.filter(Boolean).join("\n");
    return body ? '<div class="gallery">\n' + body + "\n</div>" : "";
}

// Require the whole gallery to consist of editable figures so importing cannot discard other HTML.
const figureSource = figurePattern.source.slice(1, -1);
const galleryPattern = new RegExp(
    '^<div class="gallery">\\r?\\n(' + figureSource + '(?:\\r?\\n' + figureSource + ')*)\\r?\\n</div>$',
    "m",
);

export const galleryComponent = {
    id: "gallery",
    label: "Gallery",
    mode: "block",
    fields: [
        {
            name: "items",
            label: "Pictures",
            label_singular: "Picture",
            widget: "list",
            fields: photoFields,
        },
    ],
    pattern: galleryPattern,
    fromBlock: ([, body]) => ({
        items: Array.from(body.matchAll(new RegExp(figurePattern, "gm")), readFigure),
    }),
    toBlock: ({ items = [] }: { items?: Partial<Photo>[] }) => galleryBlock(items.map(writeFigure)),
    toPreview: ({ items = [] }: { items?: Partial<Photo>[] }, getAsset) =>
        galleryBlock(items.map((photo) => previewFigure(photo, getAsset))),
} satisfies EditorComponentDefinition;
