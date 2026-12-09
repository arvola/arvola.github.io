import type { EntryCollection, Field, FileCollection, ListFieldWithSubFields } from "@sveltia/cms";
import { describe, expect, it, vi } from "vitest";
import { buildCmsConfig } from "../src/admin/config.ts";
import { BLOGS, blogContentDir } from "../src/blogs.ts";
import { ICON_COLORS, ICONS } from "../src/icons.ts";
import { LINKS_FILE, loadLinks } from "../src/lib/links.ts";

function findListField(fields: Field[] | undefined, name: string) {
    return fields?.find((field): field is ListFieldWithSubFields =>
        field.name === name && field.widget === "list" && "fields" in field && Array.isArray(field.fields),
    );
}

describe("buildCmsConfig", () => {
    const config = buildCmsConfig();
    const home = config.collections?.find((collection): collection is FileCollection =>
        "files" in collection && collection.name === "data",
    );
    const file = home?.files.find((file) => file.name === "links");
    const categories = findListField(file?.fields, "categories");
    const categoryFields = categories?.fields;
    const links = findListField(categoryFields, "links");
    const linkFields = links?.fields;

    it("uses the generated config and the GitHub backend on main", () => {
        expect(config.load_config_file).toBe(false);
        expect(config.backend).toMatchObject({
            name: "github",
            repo: "arvola/arvola.github.io",
            branch: "main",
        });
    });

    it("uses the configured Worker URL for GitHub sign-in", () => {
        const url = "https://auth.example.org";
        vi.stubEnv("PUBLIC_CMS_AUTH_URL", url);
        try {
            expect(buildCmsConfig().backend).toMatchObject({ base_url: url });
        } finally {
            vi.unstubAllEnvs();
        }
    });

    it("edits the homepage YAML through nested category and link lists", () => {
        expect(home?.label).toBe("Home page");
        expect(file).toMatchObject({ file: LINKS_FILE, label: "Links" });
        expect(categories).toMatchObject({ widget: "list", summary: "{{fields.title}}", required: false });
        expect(categoryFields?.map((field) => field.name)).toEqual(["title", "icon", "links"]);
        expect(links).toMatchObject({ widget: "list", summary: "{{fields.name}}", required: false });
        expect(linkFields?.map((field) => field.name)).toEqual(["name", "subtitle", "url", "icon", "iconColor"]);
    });

    it("requires links to start with http:// or https://", () => {
        expect(linkFields?.find((field) => field.name === "url")).toMatchObject({
            widget: "string",
            pattern: ["^https?://", "Must start with http:// or https://"],
        });
    });

    it("lets editors create page bundles with relative images for each registered blog", () => {
        const blogs = config.collections?.filter((collection): collection is EntryCollection =>
            "folder" in collection,
        );

        expect(blogs?.map(({ name }) => name)).toEqual(BLOGS.map(({ id }) => id));
        for (const blog of BLOGS) {
            const collection = blogs?.find(({ name }) => name === blog.id);
            expect(collection).toMatchObject({
                label: blog.label,
                folder: blogContentDir(blog),
                extension: "md",
                create: true,
                path: "{{slug}}/index",
                media_folder: "",
                public_folder: "",
            });
            expect(collection?.fields?.map(({ name, widget }) => [name, widget])).toEqual([
                ["title", "string"],
                ["date", "datetime"],
                ["summary", "text"],
                ["tags", "list"],
                ["draft", "boolean"],
                ["aliases", "list"],
                ["body", "richtext"],
            ]);
            expect(collection?.fields?.find(({ name }) => name === "body")).toMatchObject({
                editor_components: ["figure", "gallery"],
            });
        }
    });

    it("offers the same icons and colours as the homepage", () => {
        const line = Object.keys(ICONS).filter((icon) => icon.endsWith("-line"));
        const fill = Object.keys(ICONS).filter((icon) => icon.endsWith("-fill"));

        expect(categoryFields?.find((field) => field.name === "icon")).toMatchObject({
            widget: "select",
            options: line,
        });
        expect(linkFields?.find((field) => field.name === "icon")).toMatchObject({
            widget: "select",
            options: fill,
        });
        expect(linkFields?.find((field) => field.name === "iconColor")).toMatchObject({
            widget: "select",
            options: ICON_COLORS,
        });

        for (const category of loadLinks()) {
            if (category.icon) expect(line).toContain(category.icon);
            for (const link of category.links) {
                if (link.icon) expect(fill).toContain(link.icon);
            }
        }
    });
});
