import type { PostEntry } from "./posts.ts";
import type { BlogDef } from "./registry.ts";
import { postUrl } from "./routes.ts";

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
