import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { blogPaths, type BlogPageProps, blogUrl, postUrl } from "../../lib/blogs/routes.ts";
import { getPublishedPosts } from "../../lib/blogs/content.ts";

export const getStaticPaths = () => blogPaths();

/** The blog's RSS feed at `<basePath>/index.xml`, the same URL the Hugo site used. */
export const GET: APIRoute<BlogPageProps> = async ({ props, site }) => {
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
