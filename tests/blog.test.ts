import { describe, expect, it } from "vitest";
import { BLOGS, getBlog, bundleSlug } from "../src/lib/blogs/registry.ts";
import { blogNavigation, blogPaths, blogSegment, postUrl, realRoutes, feedUrl } from "../src/lib/blogs/routes.ts";
import { buildAliasRoutes, normalizeAlias } from "../src/lib/blogs/aliases.ts";
import { PostSchema, type PostEntry, publishedPosts } from "../src/lib/blogs/posts.ts";

const blog = getBlog("woodwork");

function post(id: string, data: Record<string, unknown>): PostEntry {
    return { id, data: PostSchema.parse({ title: id, date: "2024-01-01", ...data }) };
}

describe("blog registry", () => {
    it("registers the woodworking blog under /woodwork", () => {
        expect(blog).toMatchObject({ id: "woodwork", basePath: "/woodwork", label: "Woodworking blog" });
        expect(blogSegment(blog)).toBe("woodwork");
        expect(postUrl(blog, "my-post")).toBe("/woodwork/my-post/");
    });

    it("uses single-segment base paths and unique ids", () => {
        for (const def of BLOGS) expect(def.basePath).toMatch(/^\/[a-z0-9-]+$/);
        expect(new Set(BLOGS.map((def) => def.id)).size).toBe(BLOGS.length);
    });

    it("keeps navigation, static paths and reserved page URLs in sync", () => {
        const routes = realRoutes([]);
        expect(new Set(routes).size).toBe(routes.length);
        for (const def of BLOGS) {
            expect(feedUrl(def)).toBe(def.basePath + "/index.xml");
            for (const { section, href } of blogNavigation(def)) {
                expect(routes).toContain(href);
                expect(blogPaths(section)).toContainEqual({ params: { blog: blogSegment(def) }, props: { blog: def } });
            }
        }
        expect(blogPaths("repertoire").map((path) => path.props.blog.id)).toEqual(["piano"]);
        expect(routes).not.toContain("/woodwork/repertoire/");
    });

    it("derives the post slug from the bundle folder", () => {
        expect(bundleSlug("my-post/index.md")).toBe("my-post");
        expect(bundleSlug("my-post\\index.md")).toBe("my-post");
    });
});

describe("PostSchema", () => {
    it("fills in defaults and treats empty CMS fields as missing", () => {
        expect(PostSchema.parse({ title: "A", date: "2024-05-06", summary: "", tags: null, aliases: null })).toEqual({
            title: "A",
            date: new Date("2024-05-06"),
            tags: [],
            draft: false,
            aliases: [],
        });
    });

    it("rejects a post without a title or a valid date", () => {
        expect(() => PostSchema.parse({ date: "2024-05-06" })).toThrow();
        expect(() => PostSchema.parse({ title: "A", date: "not a date" })).toThrow();
    });
});

describe("publishedPosts", () => {
    it("hides drafts and sorts newest first", () => {
        const posts = publishedPosts([
            post("old", { date: "2020-01-01" }),
            post("draft", { date: "2030-01-01", draft: true }),
            post("new", { date: "2025-01-01" }),
        ]);
        expect(posts.map((entry) => entry.id)).toEqual(["new", "old"]);
    });
});

describe("aliases", () => {
    it("normalises absolute, relative and full URL aliases", () => {
        expect(normalizeAlias("/woodwork/post/old/x", blog)).toBe("/woodwork/post/old/x/");
        expect(normalizeAlias("post/old/x/", blog)).toBe("/woodwork/post/old/x/");
        expect(normalizeAlias("https://arvola.com/woodwork/post/old/x/", blog)).toBe("/woodwork/post/old/x/");
    });

    it("maps each alias to its post URL", () => {
        const routes = buildAliasRoutes(
            [{ blog, entry: post("x", { aliases: ["/woodwork/post/old/x/", "post/old/y"] }) }],
            ["/", "/woodwork/", "/woodwork/x/"],
        );
        expect(routes).toEqual([
            { from: "/woodwork/post/old/x/", to: "/woodwork/x/" },
            { from: "/woodwork/post/old/y/", to: "/woodwork/x/" },
        ]);
    });

    it("reports aliases that collide with a real page or another alias", () => {
        const posts = [
            { blog, entry: post("a", { aliases: ["/woodwork/b/", "/old/"] }) },
            { blog, entry: post("b", { aliases: ["/old/", "/woodwork/b"] }) },
        ];
        const real = ["/", "/woodwork/", "/woodwork/a/", "/woodwork/b/"];
        expect(() => buildAliasRoutes(posts, real)).toThrow(
            /woodwork\/a: alias "\/woodwork\/b\/" collides with the existing page \/woodwork\/b\/[\s\S]*woodwork\/b: alias "\/old\/" is already used by woodwork\/a[\s\S]*woodwork\/b: alias "\/woodwork\/b" points to the post itself/,
        );
    });
});
