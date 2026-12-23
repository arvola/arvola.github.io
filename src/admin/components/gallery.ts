import type { EditorComponentDefinition } from "@sveltia/cms";
import { enhanceGallery } from "../../lib/photos/enhance-gallery.ts";
import type { Photo } from "../../lib/photos/figure.ts";
import { galleryPattern, readGallery, writeGallery } from "../../lib/photos/gallery.ts";
import { photoFields, previewFigure } from "./figure.ts";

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
    fromBlock: readGallery,
    toBlock: writeGallery,
    toPreview: ({ items = [] }: { items?: Partial<Photo>[] }, getAsset) => {
        const gallery = document.createElement("div");
        gallery.className = "gallery";
        for (const photo of items) {
            const figure = previewFigure(photo, getAsset);
            if (figure) gallery.append(figure);
        }
        if (!gallery.childElementCount) return "";

        const thumbnails = enhanceGallery(gallery);
        // Sveltia sends focus back to the editing field on preview clicks and Enter.
        thumbnails?.addEventListener("click", (event) => event.stopPropagation());
        thumbnails?.addEventListener("keydown", (event) => {
            if (event.key === "Enter") event.stopPropagation();
        });
        return gallery;
    },
} satisfies EditorComponentDefinition;
