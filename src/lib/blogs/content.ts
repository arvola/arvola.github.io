import { type CollectionEntry, type CollectionKey, getCollection } from "astro:content";
import { BLOGS, type BlogDef } from "./registry.ts";
import { blogNavigation, postUrl } from "./routes.ts";
import { publishedPosts } from "./posts.ts";
import { renderMentions } from "../piano/composition-mentions.ts";

export type BlogPost = CollectionEntry<CollectionKey>;

/** The blog's published posts, newest first. */
export async function getPublishedPosts(blog: BlogDef): Promise<BlogPost[]> {
    const posts = publishedPosts(await getCollection(blog.id as CollectionKey));
    const reserved = new Set(blogNavigation(blog).map((item) => item.href));
    for (const post of posts) {
        if (reserved.has(postUrl(blog, post.id))) {
            throw new Error(`Blog post "${postUrl(blog, post.id)}" collides with a blog page.`);
        }
    }
    if (blog.id !== "piano") return posts;
    return posts.map((post) => {
        if (!post.rendered) return post;
        try {
            const { html, ids } = renderMentions(post.rendered.html, post.data.compositions);
            return {
                ...post,
                data: { ...post.data, compositions: ids },
                rendered: { ...post.rendered, html },
            };
        } catch (error) {
            throw new Error(`Piano article "${post.id}": ${error instanceof Error ? error.message : error}`, {
                cause: error,
            });
        }
    });
}

/** The published posts of every registered blog. */
export async function getAllPublishedPosts(): Promise<{ blog: BlogDef; entry: BlogPost }[]> {
    const perBlog = await Promise.all(
        BLOGS.map(async (blog) => (await getPublishedPosts(blog)).map((entry) => ({ blog, entry }))),
    );
    return perBlog.flat();
}
