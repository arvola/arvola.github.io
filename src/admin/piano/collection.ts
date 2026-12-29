import type { CollectionFile, FileCollection, ListField } from "@sveltia/cms";
import { contentFiles } from "../../lib/content/files.ts";
import { termId } from "../../lib/piano/explainers.ts";
import { progressOptions } from "../../lib/piano/presentation.ts";
import { compositionId } from "../../lib/piano/repertoire.ts";
import { citationComponent } from "./references.ts";

const works: ListField = {
    name: "works",
    label: "Compositions",
    label_singular: "Composition",
    widget: "list",
    collapsed: true,
    required: false,
    summary: "{{fields.title}} · {{fields.catalogue}} · {{fields.status}}",
    fields: [
        {
            name: "title",
            label: "Title and key",
            widget: "string",
            hint: "Prelude in E minor",
        },
        {
            name: "catalogue",
            label: "Catalogue number",
            widget: "string",
            required: false,
            hint: "op. 28, no. 4 or WN 37",
        },
        {
            name: "tags",
            label: "Tags",
            widget: "list",
            required: false,
            hint: "For example, disputed, reconstruction or arrangement.",
        },
        {
            name: "notes",
            label: "Notes",
            widget: "richtext",
            required: false,
            format: "markdown",
            minimal: true,
            editor_components: [citationComponent.id],
            hint: "Add alternate names, sources or other context.",
        },
        {
            name: "status",
            label: "Progress",
            widget: "select",
            default: "listed",
            options: progressOptions,
        },
        {
            name: "id",
            label: "Permanent ID",
            widget: "string",
            hint: "For example, chopin-op28-4. Keep this unchanged once linked from a post.",
            pattern: [compositionId.source, "Use lowercase letters, numbers and single hyphens."],
        },
    ],
};

export const repertoireFile: CollectionFile = {
    name: "repertoire",
    label: "Repertoire",
    file: contentFiles.repertoire,
    fields: [works],
};

export const explainersFile: CollectionFile = {
    name: "explainers",
    label: "Explainers",
    file: contentFiles.explainers,
    fields: [
        {
            name: "terms",
            label: "Explainers",
            label_singular: "Explainer",
            widget: "list",
            collapsed: true,
            required: false,
            summary: "{{fields.term}}",
            fields: [
                { name: "term", label: "Term", widget: "string" },
                {
                    name: "id",
                    label: "Permanent ID",
                    widget: "string",
                    hint: "For example, rubato. Keep this unchanged once linked from a post.",
                    pattern: [termId.source, "Use lowercase letters, numbers and single hyphens."],
                },
                {
                    name: "explanation",
                    label: "Explanation",
                    widget: "richtext",
                    format: "markdown",
                    buttons: ["bold", "italic", "strikethrough", "code", "link", "bulleted-list", "numbered-list"],
                    editor_components: [],
                },
            ],
        },
    ],
};

const libraryFile: CollectionFile = {
    name: "library",
    label: "Reference library",
    file: contentFiles.referenceSettings,
    media_folder: "sources",
    public_folder: "sources",
    fields: [
        {
            name: "file",
            label: "Zotero Better CSL JSON export",
            widget: "file",
            accept: ".json",
            choose_url: false,
            hint: "Upload the complete public collection, including previously cited sources. Save, wait for deployment, then reload the editor.",
        },
    ],
};

export const pianoSettings: FileCollection = {
    name: "piano-settings",
    label: "Piano settings",
    files: [
        {
            name: "landing",
            label: "Landing page",
            file: contentFiles.pianoSite,
            fields: [{ name: "subtitle", label: "Introduction", widget: "text" }],
        },
        repertoireFile,
        explainersFile,
        libraryFile,
    ],
};
