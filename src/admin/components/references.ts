import type { EditorComponentDefinition, Field } from "@sveltia/cms";
import { library } from "../../references/library.ts";
import { labels, marker, sourceOptions } from "../../references/model.ts";

const options = sourceOptions(library);
const fields: Field[] = [
    options.length
        ? { name: "source", label: "Source", widget: "select", options, dropdown_threshold: 0 }
        : {
              name: "source",
              label: "Source ID",
              widget: "string",
              hint: "Upload CSL JSON in Piano settings → Reference library to enable source selection.",
          },
    { name: "label", label: "Locator type", widget: "select", options: [...labels], default: "page" },
    {
        name: "locator",
        label: "Locator",
        widget: "string",
        required: false,
        hint: "e.g. 42–45, 2:15, or a complete custom label and value",
    },
    { name: "prefix", label: "Prefix", widget: "string", required: false },
    { name: "suffix", label: "Suffix or commentary", widget: "text", required: false },
];

function component(kind: "citation" | "note"): EditorComponentDefinition {
    const citation = kind === "citation";
    return {
        id: kind,
        label: citation ? "Citation" : "Note",
        mode: "dialog",
        summary: citation ? "Cite · {{source}} {{locator}}" : "Note · {{text}}",
        fields: citation
            ? [
                  ...fields,
                  {
                      name: "additional",
                      label: "Additional sources",
                      label_singular: "Source",
                      widget: "list",
                      fields,
                      required: false,
                  },
              ]
            : [
                  {
                      name: "text",
                      label: "Note",
                      widget: "richtext",
                      multiline: false,
                      buttons: ["bold", "italic", "strikethrough", "code", "link"],
                      editor_components: [],
                  },
              ],
        pattern: new RegExp(`<span data-piano-${kind}="v1:([^"]+)"></span>`),
        fromBlock: ([, payload]) => JSON.parse(decodeURIComponent(payload)),
        toBlock: (data) => marker(kind, data),
        toPreview: (data) => {
            const span = document.createElement("span");
            span.dataset.pianoReference = encodeURIComponent(JSON.stringify(data));
            return span;
        },
    };
}

export const citationComponent = component("citation");
export const noteComponent = component("note");
