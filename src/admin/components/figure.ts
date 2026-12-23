import type { EditorComponentDefinition, Field, GetAsset } from "@sveltia/cms";

import { type Photo, figurePattern, readFigure, singleLineAlt, writeFigure } from "../../lib/photos/figure.ts";

export const photoFields: Field[] = [
    { name: "src", label: "Picture", widget: "image" },
    { name: "alt", label: "Alt text", widget: "text" },
    { name: "caption", label: "Caption", widget: "string", required: false },
];

export function previewFigure({ src, alt = "", caption }: Partial<Photo>, getAsset: GetAsset): HTMLElement | "" {
    if (!src) return "";

    const figure = document.createElement("figure");
    const image = document.createElement("img");
    image.src = getAsset(src)?.url ?? src;
    image.alt = singleLineAlt(alt);
    figure.append(image);
    if (caption) {
        const figcaption = document.createElement("figcaption");
        figcaption.textContent = caption;
        figure.append(figcaption);
    }
    return figure;
}

export const figureComponent = {
    id: "figure",
    label: "Figure",
    mode: "block",
    fields: photoFields,
    pattern: figurePattern,
    fromBlock: readFigure,
    toBlock: writeFigure,
    toPreview: previewFigure,
} satisfies EditorComponentDefinition;
