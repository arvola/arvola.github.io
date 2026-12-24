import { readFile } from "node:fs/promises";
import { glob, type Loader } from "astro/loaders";
import { extractFrontmatter } from "astro/markdown";
import { parse } from "yaml";
import { type BlogDef, blogContentDir, bundleSlug } from "./registry.ts";

// Astro parses unquoted YAML dates as timestamps, rolling e.g. February 31 into March.
// Recover just that field as written so the schema sees the same value as a quoted date.
export function sourceDate(source: string, parsed: Date): unknown {
    const yaml = extractFrontmatter(source);
    if (!yaml || !source.trimStart().startsWith("---")) return parsed;
    return parse(yaml, { merge: true }).date;
}

export function postLoader(blog: BlogDef): Loader {
    const loader = glob({
        base: blogContentDir(blog),
        pattern: "*/index.md",
        generateId: ({ entry }) => bundleSlug(entry),
    });
    return {
        name: "post-loader",
        load(context) {
            return loader.load({
                ...context,
                async parseData(entry) {
                    if (entry.data.date instanceof Date && entry.filePath) {
                        const source = await readFile(entry.filePath, "utf8");
                        const date = sourceDate(source, entry.data.date);
                        return context.parseData({ ...entry, data: { ...entry.data, date } });
                    }
                    return context.parseData(entry);
                },
            });
        },
    };
}
