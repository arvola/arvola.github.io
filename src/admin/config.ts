import type { CmsConfig } from "@sveltia/cms";
import { ICON_COLORS } from "../icons.ts";
import { iconField } from "./fields/icon.ts";

export function buildCmsConfig(): CmsConfig {
    return {
        load_config_file: false,
        backend: {
            name: "github",
            repo: "arvola/arvola.github.io",
            branch: "main",
            base_url: "https://sveltia-cms-auth.example.workers.dev",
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
                                required: false,
                                fields: [
                                    { name: "title", label: "Title", widget: "string" },
                                    iconField({ name: "icon", label: "Icon", variant: "line", required: false }),
                                    {
                                        name: "links",
                                        label: "Links",
                                        widget: "list",
                                        label_singular: "Link",
                                        summary: "{{fields.name}}",
                                        required: false,
                                        fields: [
                                            { name: "name", label: "Name", widget: "string" },
                                            { name: "subtitle", label: "Description", widget: "string", required: false },
                                            {
                                                name: "url",
                                                label: "URL",
                                                widget: "string",
                                                pattern: ["^https?://", "Must start with http:// or https://"],
                                            },
                                            iconField({ name: "icon", label: "Icon", variant: "fill", required: false }),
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
        ],
    };
}