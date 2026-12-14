import type { CmsConfig, EntryCollection, Field } from "@sveltia/cms";
import { BLOGS, type BlogDef, blogContentDir } from "../blogs.ts";
import { ICON_COLORS } from "../icons.ts";
import { LINK_URL_MESSAGE, LINK_URL_PATTERN } from "../link-url.ts";
import { iconField } from "./fields/icon.ts";

export function blogCollection(blog: BlogDef): EntryCollection {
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
            ...(blog.id === "piano" ? [
                { name: "category", label: "Editorial category", widget: "string", required: false },
                { name: "compositions", label: "Composition names", widget: "list", required: false },
                {
                    name: "recordings",
                    label: "Recordings",
                    widget: "list",
                    required: false,
                    fields: [
                        { name: "title", label: "Recording title", widget: "string" },
                        { name: "src", label: "Audio file", widget: "file" },
                    ],
                },
            ] satisfies Field[] : []),
            {
                name: "body", label: "Body", widget: "richtext",
                editor_components: blog.id === "piano" ? ["figure", "gallery", "citation", "note"] : ["figure", "gallery"],
            },
        ],
    };
}

export function buildCmsConfig(): CmsConfig {
    return {
        load_config_file: false,
        backend: {
            name: "github",
            repo: "arvola/arvola.github.io",
            branch: "main",
            auth_type: "additions",
            base_url: "https://sveltia.arvola.com",
        },
        media_folder: "public/uploads",
        public_folder: "/uploads",
        collections: [
            {
                name: "data",
                label: "Home page",
                files: [
                    {
                        name: "links",
                        label: "Links",
                        file: "src/content/home/links.yml",
                        fields: [
                            {
                                name: "categories",
                                label: "Categories",
                                widget: "list",
                                label_singular: "Category",
                                summary: "{{fields.title}}",
                                collapsed: true,
                                required: false,
                                fields: [
                                    {
                                        name: "title",
                                        label: "Title",
                                        widget: "string",
                                    },
                                    iconField({
                                        name: "icon",
                                        label: "Icon",
                                        variant: "line",
                                        required: false,
                                    }),
                                    {
                                        name: "links",
                                        label: "Links",
                                        widget: "list",
                                        label_singular: "Link",
                                        summary: "{{fields.name}}",
                                        collapsed: true,
                                        required: false,
                                        fields: [
                                            {
                                                name: "name",
                                                label: "Name",
                                                widget: "string",
                                            },
                                            {
                                                name: "subtitle",
                                                label: "Description",
                                                widget: "string",
                                                required: false,
                                            },
                                            {
                                                name: "url",
                                                label: "URL",
                                                widget: "string",
                                                pattern: [LINK_URL_PATTERN.source, LINK_URL_MESSAGE],
                                            },
                                            iconField({
                                                name: "icon",
                                                label: "Icon",
                                                variant: "fill",
                                                required: false,
                                            }),
                                            {
                                                name: "iconColor",
                                                label: "Icon colour",
                                                widget: "select",
                                                options: [...ICON_COLORS],
                                                required: false,
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
            ...BLOGS.map(blogCollection),
            {
                name: "piano-settings",
                label: "Piano settings",
                files: [{
                    name: "landing",
                    label: "Landing page",
                    file: "src/content/blogs/piano/site.yml",
                    fields: [{ name: "subtitle", label: "Introduction", widget: "text" }],
                }, {
                    name: "library",
                    label: "Reference library",
                    file: "src/content/blogs/piano/reference-settings.json",
                    media_folder: "sources",
                    public_folder: "sources",
                    fields: [{
                        name: "file", label: "Zotero CSL JSON export", widget: "file", accept: ".json",
                        choose_url: false,
                        hint: "Upload the complete public collection, including previously cited sources. Save, wait for deployment, then reload the editor.",
                    }],
                }],
            },
        ],
    };
}
