import type { EditorComponentDefinition, RelationField } from "@sveltia/cms";
import { mentionPattern, readMention, resolveMention } from "../../lib/piano/composition-mentions.ts";
import { marker } from "../../references/model.ts";

export const compositionPicker: RelationField = {
    name: "work",
    label: "Composition",
    widget: "relation",
    collection: "piano-settings",
    file: "repertoire",
    value_field: "works.*.id",
    display_fields: ["works.*.title", "works.*.catalogue"],
    search_fields: ["works.*.title", "works.*.catalogue", "works.*.id"],
};

export const compositionComponent = {
    id: "composition",
    label: "Composition",
    mode: "dialog",
    summary: "{{work}} · {{display}}",
    fields: [
        compositionPicker,
        {
            name: "display",
            label: "Display",
            widget: "select",
            default: "full",
            options: [
                { label: "Full", value: "full" },
                { label: "Short", value: "short" },
                { label: "Catalogue only", value: "catalogue" },
                { label: "Custom", value: "custom" },
            ],
        },
        {
            name: "custom",
            label: "Custom wording",
            widget: "string",
            required: false,
            hint: "Used for Custom only. Leave blank to use the short title.",
        },
        { name: "link", label: "Link to repertoire", widget: "boolean", default: true, required: false },
    ],
    pattern: mentionPattern,
    fromBlock: ([, payload]) => readMention(payload),
    toBlock: (data) => marker("composition", data),
    toPreview(data) {
        if (!data.work) return "";
        try {
            const { text, href, id } = resolveMention(data);
            const element = document.createElement(href ? "a" : "span");
            if (href) element.setAttribute("href", href);
            element.dataset.compositionId = id;
            element.textContent = text;
            return element;
        } catch (error) {
            const warning = document.createElement("span");
            warning.textContent = `⚠ ${error instanceof Error ? error.message : error}`;
            return warning;
        }
    },
} satisfies EditorComponentDefinition;
