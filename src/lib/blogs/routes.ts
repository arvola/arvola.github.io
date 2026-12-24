import { BLOGS, type BlogDef, type BlogSection, sectionLabels } from "./registry.ts";

export interface BlogPageProps {
    blog: BlogDef;
}

export function blogSegment(blog: BlogDef): string {
    return blog.basePath.slice(1);
}

export function blogUrl(blog: BlogDef, section: BlogSection = "latest"): string {
    return section === "latest" ? `${blog.basePath}/` : `${blog.basePath}/${section}/`;
}

export function postUrl(blog: BlogDef, slug: string): string {
    return `${blogUrl(blog)}${slug}/`;
}

export function feedUrl(blog: BlogDef): string {
    return `${blogUrl(blog)}index.xml`;
}

export function blogPaths(section: BlogSection = "latest") {
    return BLOGS.filter((blog) => blog.sections.includes(section)).map((blog) => ({
        params: { blog: blogSegment(blog) },
        props: { blog },
    }));
}

export function blogNavigation(blog: BlogDef) {
    return blog.sections.map((section) => ({ section, label: sectionLabels[section], href: blogUrl(blog, section) }));
}

function blogRoutes(blog: BlogDef) {
    return [...blogNavigation(blog).map((item) => item.href), feedUrl(blog)];
}

/** A URL segment must stay a single, non-traversing directory name when decoded. */
export function validSegment(segment: string) {
    try {
        const name = decodeURIComponent(segment);
        return name !== "" && name !== "." && name !== ".." && !/[/\\?#\0]/.test(name);
    } catch {
        return false;
    }
}

// Astro writes directory pages to index.html. No other route can use that file
// (or a feed) as a directory, even several levels down in an old alias.
function outputFile(route: string) {
    return decodeURIComponent(route.endsWith("/") ? route + "index.html" : route);
}

export function conflictingRoute(route: string, reserved: Iterable<string>) {
    const file = outputFile(route);
    for (const other of reserved) {
        const path = outputFile(other);
        if (path === file || path.startsWith(file + "/") || file.startsWith(path + "/")) return other;
    }
}

export function validatePostSlugs(blog: BlogDef, posts: readonly { id: string }[]) {
    const reserved = blogRoutes(blog);
    for (const { id } of posts) {
        if (!validSegment(id)) throw new Error(`Invalid post slug "${id}" in ${blog.id}.`);
        const route = postUrl(blog, id);
        const conflict = conflictingRoute(route, reserved);
        if (conflict) throw new Error(`Blog post "${route}" collides with ${conflict}.`);
        reserved.push(route);
    }
}

/** Page and feed URLs reserved before generating alias redirects. */
export function realRoutes(posts: readonly { blog: BlogDef; entry: { id: string } }[]): string[] {
    return ["/", "/admin/", ...BLOGS.flatMap(blogRoutes), ...posts.map(({ blog, entry }) => postUrl(blog, entry.id))];
}
