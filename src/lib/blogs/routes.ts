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

/** Page URLs reserved before generating alias redirects. */
export function realRoutes(posts: readonly { blog: BlogDef; entry: { id: string } }[]): string[] {
    return [
        "/",
        "/admin/",
        ...BLOGS.flatMap((blog) => blogNavigation(blog).map((item) => item.href)),
        ...posts.map(({ blog, entry }) => postUrl(blog, entry.id)),
    ];
}
