import { z } from "astro/zod";
import { contentFiles } from "../content/files.ts";
import { listField, optionalField } from "../content/fields.ts";
import { parseYaml } from "../content/yaml.ts";
import { ICON_COLORS, isIconName, resolveCategoryIcon } from "../icons.ts";
import { LINK_URL_MESSAGE, LINK_URL_PATTERN } from "./link-url.ts";

export const LinkSchema = z.object({
    name: z.string().min(1),
    subtitle: optionalField(z.string()).default(""),
    url: z
        .string()
        .refine((url) => LINK_URL_PATTERN.test(url) && (url.startsWith("/") || URL.canParse(url)), LINK_URL_MESSAGE),
    icon: optionalField(z.string().refine(isIconName, "Unknown bookmark icon")),
    iconColor: optionalField(z.enum(ICON_COLORS)),
});

export const CategorySchema = z.object({
    title: z.string().min(1),
    icon: optionalField(z.string().refine(resolveCategoryIcon, "Unknown category icon")),
    links: listField(LinkSchema),
});

export const LinksFileSchema = z.object({
    categories: z.array(CategorySchema),
});

export type Link = z.infer<typeof LinkSchema>;
export type Category = z.infer<typeof CategorySchema>;

export function parseLinks(source: string, file: string = contentFiles.links): Category[] {
    return parseYaml(LinksFileSchema, source, file).categories;
}
