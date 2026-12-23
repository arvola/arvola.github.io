import { contentFiles } from "../lib/content/files.ts";
import type { CmsConfig, EntryCollection, Field } from "@sveltia/cms";
import { BLOGS, type BlogDef, blogContentDir } from "../lib/blogs/registry.ts";
import { ICON_COLORS } from "../lib/icons.ts";
import { LINK_URL_MESSAGE, LINK_URL_PATTERN } from "../lib/home/link-url.ts";
import { iconField } from "./fields/icon.ts";
import { compositionId } from "../lib/piano/repertoire.ts";
import { compositionPicker } from "./components/composition.ts";

const photo = { format: "webp", width: 2560, height: 2560, quality: 90 } as const;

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
            ...(blog.id === "piano"
                ? ([
                      { name: "category", label: "Editorial category", widget: "string", required: false },
                      {
                          ...compositionPicker,
                          name: "compositions",
                          label: "Compositions",
                          multiple: true,
                          required: false,
                          hint: "Inline compositions are included automatically. Add any other pieces here.",
                      },
                  ] satisfies Field[])
                : []),
            {
                name: "body",
                label: "Body",
                widget: "richtext",
                editor_components:
                    blog.id === "piano"
                        ? ["figure", "gallery", "citation", "note", "composition"]
                        : ["figure", "gallery"],
            },
        ],
    };
}

export function buildCmsConfig(): CmsConfig {
    return {
        load_config_file: false,
        app_title: "Arvola Admin",
        logo: { src: "/android-chrome-192x192.png" },
        backend: {
            name: "github",
            repo: "arvola/arvola.github.io",
            branch: "main",
            auth_type: "additions",
            base_url: "https://sveltia.arvola.com",
        },
        media_folder: "public/uploads",
        media_libraries: {
            all: { transformations: { jpeg: photo, png: photo, webp: photo, heic: photo, avif: photo } },
        },
        public_folder: "/uploads",
        collections: [
            {
                name: "data",
                label: "Home page",
                files: [
                    {
                        name: "links",
                        label: "Links",
                        file: contentFiles.links,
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
                files: [
                    {
                        name: "landing",
                        label: "Landing page",
                        file: contentFiles.pianoSite,
                        fields: [{ name: "subtitle", label: "Introduction", widget: "text" }],
                    },
                    {
                        name: "repertoire",
                        label: "Repertoire",
                        file: contentFiles.repertoire,
                        fields: [
                            {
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
                                        editor_components: ["citation"],
                                        hint: "Add alternate names, sources or other context.",
                                    },
                                    {
                                        name: "status",
                                        label: "Progress",
                                        widget: "select",
                                        default: "listed",
                                        options: [
                                            { label: "Catalogue only", value: "listed" },
                                            { label: "Working on", value: "working" },
                                            { label: "Learned", value: "learned" },
                                        ],
                                    },
                                    {
                                        name: "id",
                                        label: "Permanent ID",
                                        widget: "string",
                                        hint: "For example, chopin-op28-4. Keep this unchanged once linked from a post.",
                                        pattern: [
                                            compositionId.source,
                                            "Use lowercase letters, numbers and single hyphens.",
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                    {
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
                    },
                ],
            },
        ],
    };
}
