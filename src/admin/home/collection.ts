import type { CollectionFile, FileCollection, ListField } from "@sveltia/cms";
import { contentFiles } from "../../lib/content/files.ts";
import { ICON_COLORS } from "../../lib/icons.ts";
import { LINK_URL_MESSAGE, LINK_URL_PATTERN } from "../../lib/home/link-url.ts";
import { iconField } from "./icon-field.ts";

const links: ListField = {
    name: "links",
    label: "Links",
    widget: "list",
    label_singular: "Link",
    summary: "{{fields.name}}",
    collapsed: true,
    required: false,
    fields: [
        { name: "name", label: "Name", widget: "string" },
        { name: "subtitle", label: "Description", widget: "string", required: false },
        {
            name: "url",
            label: "URL",
            widget: "string",
            pattern: [LINK_URL_PATTERN.source, LINK_URL_MESSAGE],
        },
        iconField("fill"),
        {
            name: "iconColor",
            label: "Icon colour",
            widget: "select",
            options: [...ICON_COLORS],
            required: false,
        },
    ],
};

export const linksFile: CollectionFile = {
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
            fields: [{ name: "title", label: "Title", widget: "string" }, iconField("line"), links],
        },
    ],
};

export const homeCollection: FileCollection = {
    name: "data",
    label: "Home page",
    files: [linksFile],
};
