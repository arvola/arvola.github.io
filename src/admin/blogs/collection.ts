import type { EntryCollection, Field } from "@sveltia/cms";
import { type BlogDef, blogContentDir } from "../../lib/blogs/registry.ts";
import { compositionComponent, compositionPicker } from "../piano/composition.ts";
import { explainerComponent } from "../piano/explainer.ts";
import { excerptComponent } from "../piano/excerpt.ts";
import { citationComponent, noteComponent } from "../piano/references.ts";
import { figureComponent } from "./figure.ts";
import { galleryComponent } from "./gallery.ts";

const photoComponents = [figureComponent, galleryComponent];
export const postComponents = [
    ...photoComponents,
    citationComponent,
    noteComponent,
    compositionComponent,
    explainerComponent,
    excerptComponent,
];

const pianoFields: Field[] = [
    { name: "category", label: "Editorial category", widget: "string", required: false },
    {
        ...compositionPicker,
        name: "compositions",
        label: "Compositions",
        multiple: true,
        required: false,
        hint: "Inline compositions are included automatically. Add any other pieces here.",
    },
];

export function blogCollection(blog: BlogDef): EntryCollection {
    const piano = blog.id === "piano";
    const components = piano ? postComponents : photoComponents;
    return {
        name: blog.id,
        label: blog.label,
        label_singular: "Blog post",
        folder: blogContentDir(blog),
        extension: "md",
        create: true,
        path: "{{slug}}/index",
        media_folder: "",
        public_folder: "",
        table_columns: ["title", "date", "tags", "draft"],
        sortable_fields: ["title", { field: "date", default_sort: "desc" }],
        fields: [
            { name: "title", label: "Title", widget: "string" },
            { name: "date", label: "Date", widget: "datetime", type: "date", format: "YYYY-MM-DD", default: "{{now}}" },
            { name: "summary", label: "Summary", widget: "text", required: false },
            { name: "tags", label: "Tags", widget: "list", required: false },
            { name: "draft", label: "Draft", widget: "boolean", default: false },
            { name: "aliases", label: "Aliases", widget: "list", required: false },
            ...(piano ? pianoFields : []),
            {
                name: "body",
                label: "Body",
                widget: "richtext",
                editor_components: components.map(({ id }) => id),
            },
        ],
    };
}
