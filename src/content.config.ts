import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { BLOGS, blogContentDir, bundleSlug } from "./lib/blogs/registry.ts";
import { PostSchema } from "./lib/blogs/posts.ts";

/**
 * One collection per registered blog, named after the blog id. Posts are page bundles,
 * `src/content/blogs/<blog>/<slug>/index.md`, and the entry id is the bundle folder name.
 */
export const collections = Object.fromEntries(
    BLOGS.map((blog) => [
        blog.id,
        defineCollection({
            loader: glob({
                base: blogContentDir(blog),
                pattern: "*/index.md",
                generateId: ({ entry }) => bundleSlug(entry),
            }),
            schema: PostSchema,
        }),
    ]),
);
