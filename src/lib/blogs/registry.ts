import type { IconName } from "../icons.ts";

export const sectionLabels = {
    latest: "Latest",
    repertoire: "Repertoire",
    archives: "Archives",
    about: "About",
} as const;
export type BlogSection = keyof typeof sectionLabels;

/**
 * The registry drives collections, routes, the home directory and blog navigation.
 * The section order is the navigation order. Each section has its own page template.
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
    directory: { title: string; description: string; icon: IconName };
    sections: readonly ["latest", ...Exclude<BlogSection, "latest">[]];
    showThumbnails: boolean;
}

export const BLOGS: readonly BlogDef[] = [
    {
        id: "woodwork",
        title: "Arvola Woodwork",
        label: "Woodworking blog",
        description: "Mikael's woodworking journal.",
        basePath: "/woodwork",
        directory: { title: "Woodwork", description: "Notes from the workshop.", icon: "hammer-fill" },
        sections: ["latest", "archives", "about"],
        showThumbnails: true,
    },
    {
        id: "piano",
        title: "Arvola Piano",
        label: "Piano blog",
        description: "A journal about learning to play and understand the music of Frédéric Chopin.",
        basePath: "/piano",
        directory: { title: "Piano", description: "A journey through Chopin.", icon: "music-2-fill" },
        sections: ["latest", "repertoire", "archives", "about"],
        showThumbnails: false,
    },
];

export const BLOG_CONTENT_ROOT = "src/content/blogs";

/** The folder holding the blog's page bundles, relative to the project root. */
export function blogContentDir(blog: BlogDef): string {
    return `${BLOG_CONTENT_ROOT}/${blog.id}`;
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
