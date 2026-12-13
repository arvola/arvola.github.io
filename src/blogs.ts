/**
 * The blog registry. Content collections, routes, the RSS feeds and the CMS collections are all
 * derived from this list, so adding a blog means adding one entry here and creating its content folder.
 */
export interface BlogDef {
    /** Collection name and content folder name under `src/content/blogs/`. */
    id: string;
    /** Site title, used in the blog layout and the RSS feed. */
    title: string;
    /** Short description, used in the RSS feed and meta tags. */
    description: string;
    /** URL path the blog is served under: a single segment with a leading slash and no trailing slash. */
    basePath: string;
    /** Collection label in the CMS sidebar. */
    label: string;
}

export const BLOGS: BlogDef[] = [
    {
        id: "woodwork",
        title: "Arvola Woodwork",
        label: "Woodworking blog",
        description: "Mikael's woodworking journal.",
        basePath: "/woodwork",
    },
    {
        id: "piano",
        title: "Arvola Piano",
        label: "Piano blog",
        description: "A journal about learning to play and understand the music of Frédéric Chopin.",
        basePath: "/piano",
    },
];

export const BLOG_CONTENT_ROOT = "src/content/blogs";

/** The folder holding the blog's page bundles, relative to the project root. */
export function blogContentDir(blog: BlogDef): string {
    return `${BLOG_CONTENT_ROOT}/${blog.id}`;
}

/** The route parameter for the blog, i.e. its base path without the leading slash. */
export function blogSegment(blog: BlogDef): string {
    return blog.basePath.replace(/^\//, "");
}

export function blogUrl(blog: BlogDef): string {
    return `${blog.basePath}/`;
}

export function postUrl(blog: BlogDef, slug: string): string {
    return `${blog.basePath}/${slug}/`;
}

/**
 * The post slug for a page bundle entry, i.e. the bundle folder name (`my-post/index.md` → `my-post`).
 */
export function bundleSlug(entry: string): string {
    return entry.replace(/\\/g, "/").replace(/\/index\.md$/, "");
}

export function getBlog(id: string): BlogDef {
    const blog = BLOGS.find((blog) => blog.id === id);
    if (!blog) throw new Error(`Unknown blog "${id}"`);
    return blog;
}
