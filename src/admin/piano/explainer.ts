import type { EditorComponentDefinition } from "@sveltia/cms";
import { editorMarker, encodePayload } from "../../lib/piano/markers.ts";
import { explainersFile, pianoSettings } from "./collection.ts";

export const explainerComponent = {
    id: "explainer",
    label: "Explainer",
    mode: "dialog",
    summary: "{{term}} · {{custom}}",
    fields: [
        {
            name: "term",
            label: "Term",
            widget: "relation",
            collection: pianoSettings.name,
            file: explainersFile.name,
            value_field: "terms.*.id",
            display_fields: ["terms.*.term"],
            search_fields: ["terms.*.term", "terms.*.id"],
            hint: "Manage terms in Piano settings → Explainers.",
        },
        {
            name: "custom",
            label: "Custom wording",
            widget: "string",
            required: false,
            hint: "Leave blank to use the term as written in the library.",
        },
    ],
    ...editorMarker("explainer"),
    toPreview(data) {
        const span = document.createElement("span");
        span.dataset.explainer = encodePayload(data);
        return span;
    },
} satisfies EditorComponentDefinition;
