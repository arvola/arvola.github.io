import { z } from "astro/zod";
import { listField, optionalField } from "../content/fields.ts";

/** Front matter shared by the posts of every blog. */
export const PostSchema = z.object({
    title: z.string().min(1),
    date: z.coerce.date(),
    summary: optionalField(z.string()),
    tags: listField(z.string()),
    draft: optionalField(z.boolean()).default(false),
    aliases: listField(z.string()),
    category: optionalField(z.string().trim().min(1)),
    compositions: optionalField(z.array(z.string().trim().min(1))),
});

export type Post = z.infer<typeof PostSchema>;

export interface PostEntry {
    id: string;
    data: Post;
}

/** Drops drafts and sorts newest first (ties by slug, so the order is stable). */
export function publishedPosts<T extends PostEntry>(entries: readonly T[]): T[] {
    return entries
        .filter((entry) => !entry.data.draft)
        .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}
