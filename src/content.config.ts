import { defineCollection } from "astro:content";
import { BLOGS } from "./lib/blogs/registry.ts";
import { postLoader } from "./lib/blogs/load-posts.ts";
import { PostSchema } from "./lib/blogs/posts.ts";

/**
 * One collection per registered blog, named after the blog id. Posts are page bundles,
 * `src/content/blogs/<blog>/<slug>/index.md`, and the entry id is the bundle folder name.
 */
export const collections = Object.fromEntries(
    BLOGS.map((blog) => [
        blog.id,
        defineCollection({
            loader: postLoader(blog),
            schema: PostSchema,
        }),
    ]),
);
