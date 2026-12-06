import rss from "@astrojs/rss";
import type { APIRoute, GetStaticPaths } from "astro";
import { BLOGS, type BlogDef, blogSegment, blogUrl, postUrl } from "../../blogs.ts";
import { getPublishedPosts } from "../../lib/blog-content.ts";

export const getStaticPaths = (() =>
    BLOGS.map((blog) => ({ params: { blog: blogSegment(blog) }, props: { blog } }))) satisfies GetStaticPaths;

/** The blog's RSS feed at `<basePath>/index.xml`, the same URL the Hugo site used. */
export const GET: APIRoute<{ blog: BlogDef }> = async ({ props, site }) => {
    const { blog } = props;
    const posts = await getPublishedPosts(blog);

    return rss({
        title: blog.title,
        description: blog.description,
        site: new URL(blogUrl(blog), site),
        trailingSlash: true,
        items: posts.map((post) => ({
            title: post.data.title,
            pubDate: post.data.date,
            description: post.data.summary,
            link: postUrl(blog, post.id),
            categories: post.data.tags,
        })),
        customData: "<language>en</language>",
    });
};
