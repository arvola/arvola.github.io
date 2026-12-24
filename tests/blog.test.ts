import { describe, expect, it } from "vitest";
import { parseFrontmatter } from "astro/markdown";
import { sourceDate } from "../src/lib/blogs/load-posts.ts";
import { BLOGS, getBlog, bundleSlug } from "../src/lib/blogs/registry.ts";
import {
    blogNavigation,
    blogPaths,
    blogSegment,
    postUrl,
    realRoutes,
    feedUrl,
    validatePostSlugs,
} from "../src/lib/blogs/routes.ts";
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
            expect(routes).toContain(feedUrl(def));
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

describe("post slugs", () => {
    it.each([".", "..", "%2e.", "a/b", "a%2fb", "index.xml", "index%2exml", "index.html", "about"])(
        "rejects invalid or reserved slug %s",
        (id) => {
            expect(() => validatePostSlugs(blog, [{ id }])).toThrow(/slug|collides/);
        },
    );

    it("allows similarly named pages and unused sections", () => {
        expect(() => validatePostSlugs(blog, [{ id: "index.xml-old" }, { id: "repertoire" }])).not.toThrow();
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

    it("rejects a post without a title", () => {
        expect(() => PostSchema.parse({ date: "2024-05-06" })).toThrow();
    });

    it.each([null, undefined, true, false, 0, "", "not a date", "2026-02-31", "2025-02-29", new Date(NaN)])(
        "rejects invalid dates (%s)",
        (date) => {
            expect(() => PostSchema.parse({ title: "A", date })).toThrow(/calendar date/);
        },
    );

    it("accepts Astro Date objects and valid leap days", () => {
        const date = new Date("2024-02-29");
        expect(PostSchema.parse({ title: "A", date }).date).toEqual(date);
        expect(PostSchema.parse({ title: "A", date: "2024-02-29" }).date).toEqual(date);
    });

    it("validates unquoted YAML dates before Astro can roll them into another month", () => {
        const source = "---\ndate: 2026-02-31\n---\nBody";
        const parsed = parseFrontmatter(source).frontmatter.date;
        const date = sourceDate(source, parsed);
        expect(() => PostSchema.parse({ title: "A", date })).toThrow(/calendar date/);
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
    function aliases(...aliases: string[]) {
        const posts = [{ blog, entry: post("x", { aliases }) }];
        return buildAliasRoutes(posts, realRoutes(posts));
    }

    it.each(["./old", "/old/../about", "https://arvola.com/../archive", "old/%2e.", "a%2Fb", "bad\\path"])(
        "rejects invalid segments in %s",
        (alias) => {
            expect(() => aliases(alias)).toThrow(/invalid path segment/);
        },
    );

    it.each(["index.xml", "index.xml/old", "/piano/index.xml/", "/index.html/x", "x/index.html", "about/index.html/y"])(
        "rejects aliases requiring a directory at a published file (%s)",
        (alias) => {
            expect(() => aliases(alias)).toThrow(/collides/);
        },
    );

    it("checks generated alias files in both directions and allows ordinary nested pages", () => {
        expect(() => aliases("old", "old/index.html/deep")).toThrow(/conflicts/);
        expect(() => aliases("old/index.html/deep", "old")).toThrow(/conflicts/);
        expect(aliases("old", "old/deep", "index.xml-backup", "old/index.xml")).toHaveLength(4);
    });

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
        const build = () => buildAliasRoutes(posts, real);
        expect(build).toThrow('woodwork/a: alias "/woodwork/b/" collides with the existing route /woodwork/b/');
        expect(build).toThrow('woodwork/b: alias "/old/" conflicts with /old/ used by woodwork/a');
        expect(build).toThrow('woodwork/b: alias "/woodwork/b" points to the post itself');
    });
});
