import { z } from "astro/zod";
import { parse } from "yaml";
import linksSource from "../content/home/links.yml?raw";
import { ICON_COLORS } from "../icons.ts";
import { LINK_URL_MESSAGE, LINK_URL_PATTERN } from "../link-url.ts";

export const LINKS_FILE = "src/content/home/links.yml";

/**
 * The CMS may write empty strings or nulls for optional fields that were cleared, treat those as missing.
 */
function optional<T extends z.ZodType>(schema: T) {
    return z.preprocess((value) => (value === "" || value === null ? undefined : value), schema.optional());
}

export const LinkSchema = z.object({
    name: z.string().min(1),
    subtitle: z.preprocess((value) => value ?? "", z.string()),
    url: z.string().regex(LINK_URL_PATTERN, LINK_URL_MESSAGE),
    icon: optional(z.string()),
    iconColor: optional(z.enum(ICON_COLORS)),
});

export const CategorySchema = z.object({
    title: z.string().min(1),
    icon: optional(z.string()),
    links: z.preprocess((value) => value ?? [], z.array(LinkSchema)),
});

export const LinksFileSchema = z.object({
    categories: z.array(CategorySchema),
});

export type Link = z.infer<typeof LinkSchema>;
export type Category = z.infer<typeof CategorySchema>;

/**
 * Parses and validates the YAML source of the links file, throwing a readable error if it is invalid.
 */
export function parseLinks(source: string, file: string = LINKS_FILE): Category[] {
    let data: unknown;
    try {
        data = parse(source);
    } catch (e) {
        throw new Error(`${file} is not valid YAML: ${(e as Error).message}`);
    }

    const result = LinksFileSchema.safeParse(data);
    if (!result.success) {
        const issues = result.error.issues
            .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
            .join("\n");
        throw new Error(`${file} does not match the links schema:\n${issues}`);
    }
    return result.data.categories;
}

/**
 * Loads the homepage categories and links from `src/content/home/links.yml`.
 */
export function loadLinks(): Category[] {
    return parseLinks(linksSource);
}
