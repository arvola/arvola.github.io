import { z } from "astro/zod";
import { type BlogDef, postUrl } from "../blogs.ts";

/**
 * The CMS may write empty strings or nulls for optional fields that were cleared, treat those as missing.
 */
function blankAsMissing(value: unknown) {
    return value === "" || value === null ? undefined : value;
}

/** Front matter shared by the posts of every blog. */
export const PostSchema = z.object({
    title: z.string().min(1),
    date: z.coerce.date(),
    summary: z.preprocess(blankAsMissing, z.string().optional()),
    tags: z.preprocess((value) => blankAsMissing(value) ?? [], z.array(z.string())),
    draft: z.preprocess((value) => blankAsMissing(value) ?? false, z.boolean()),
    aliases: z.preprocess((value) => blankAsMissing(value) ?? [], z.array(z.string())),
    category: z.preprocess(blankAsMissing, z.string().trim().min(1).optional()),
    compositions: z.preprocess(blankAsMissing, z.array(z.string().trim().min(1)).optional()),
    recordings: z.preprocess(blankAsMissing, z.array(z.object({
        src: z.string().min(1),
        title: z.string().trim().min(1),
    })).optional()),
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

/**
 * Normalises a site path to the `/a/b/` form used by the routes. Like in Hugo, an alias without a leading slash is
 * relative to the blog (`post/old/x` → `/woodwork/post/old/x/`).
 */
export function normalizeAlias(alias: string, blog: BlogDef): string {
    let path = alias.trim().replace(/^https?:\/\/[^/]+/i, "");
    if (!path.startsWith("/")) path = `${blog.basePath}/${path}`;
    path = path.replace(/\/{2,}/g, "/");
    return path.endsWith("/") ? path : `${path}/`;
}

export interface AliasRoute {
    /** The alias path in `/a/b/` form. */
    from: string;
    /** The post URL the alias redirects to. */
    to: string;
}

/**
 * Collects the alias redirects of the given published posts. Throws if an alias collides with a real route or with
 * another alias, so a broken redirect never silently replaces a page.
 */
export function buildAliasRoutes(
    posts: readonly { blog: BlogDef; entry: PostEntry }[],
    realRoutes: Iterable<string>,
): AliasRoute[] {
    const reserved = new Set(realRoutes);
    const routes = new Map<string, AliasRoute & { source: string }>();
    const problems: string[] = [];

    for (const { blog, entry } of posts) {
        const to = postUrl(blog, entry.id);
        const source = `${blog.id}/${entry.id}`;
        for (const alias of entry.data.aliases) {
            const from = normalizeAlias(alias, blog);
            const existing = routes.get(from);
            if (from === to) {
                problems.push(`${source}: alias "${alias}" points to the post itself`);
            } else if (reserved.has(from)) {
                problems.push(`${source}: alias "${alias}" collides with the existing page ${from}`);
            } else if (existing) {
                problems.push(`${source}: alias "${alias}" is already used by ${existing.source}`);
            } else {
                routes.set(from, { from, to, source });
            }
        }
    }

    if (problems.length) {
        throw new Error(`Invalid blog post aliases:\n${problems.map((problem) => `  - ${problem}`).join("\n")}`);
    }
    return [...routes.values()].map(({ from, to }) => ({ from, to }));
}
