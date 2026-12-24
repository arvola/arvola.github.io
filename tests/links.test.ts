import { describe, expect, it } from "vitest";
import { resolveBookmarkIcon, resolveCategoryIcon } from "../src/lib/icons.ts";
import { loadLinks } from "../src/lib/home/load-links.ts";
import { LinkSchema, parseLinks } from "../src/lib/home/links.ts";
import { LINK_URL_PATTERN } from "../src/lib/home/link-url.ts";
import { linksFile } from "../src/admin/home/collection.ts";

describe("links.yml", () => {
    it("matches the bookmark schema", () => {
        expect(loadLinks).not.toThrow();
    });
});

describe("parseLinks", () => {
    it("fills in defaults and treats empty optional fields as missing", () => {
        const [cat, empty] = parseLinks(`
categories:
  - title: Empty
    icon: ""
    links:
      - name: Example
        url: https://example.com
        icon: null
        iconColor: ""
  - title: No links
`);
        expect(cat.icon).toBeUndefined();
        expect(cat.links[0]).toEqual({ name: "Example", subtitle: "", url: "https://example.com" });
        expect(resolveBookmarkIcon(cat.links[0].icon)).toBe("link-2-fill");
        expect(empty.links).toEqual([]);
        expect(parseLinks("categories: []")).toEqual([]);
    });

    it("checks supplied icons, including legacy category keys", () => {
        const source = (icon: string, bookmark: string) =>
            JSON.stringify({
                categories: [{ title: "Docs", icon, links: [{ name: "Home", url: "/", icon: bookmark }] }],
            });
        expect(parseLinks(source("food", "link-2-fill"))[0].icon).toBe("food");
        expect(() => parseLinks(source("missing", "link-2-fill"))).toThrow(/categories\.0\.icon/);
        expect(() => parseLinks(source("link-2-line", "toString"))).toThrow(/categories\.0\.links\.0\.icon/);
    });

    it("rejects an invalid URL with the path in the message", () => {
        expect(() =>
            parseLinks(`
categories:
  - title: Bad
    links:
      - name: Example
        url: example.com
`),
        ).toThrow(/categories\.0\.links\.0\.url: Enter a complete/);
    });

    it("rejects an unknown icon colour", () => {
        expect(() =>
            parseLinks(`
categories:
  - title: Bad
    links:
      - name: Example
        url: https://example.com
        iconColor: purple
`),
        ).toThrow(/categories\.0\.links\.0\.iconColor/);
    });

    it("rejects a file without categories and invalid YAML", () => {
        expect(() => parseLinks("links: []")).toThrow(/does not match the schema/);
        expect(() => parseLinks("categories: [")).toThrow(/is not valid YAML/);
    });
});

describe("bookmark URLs", () => {
    it("uses the shared pattern on the URL field in the editor", () => {
        const field = (name: string, options: object) =>
            expect.arrayContaining([expect.objectContaining({ name, ...options })]);
        const urls = field("url", { pattern: [LINK_URL_PATTERN.source, expect.any(String)] });
        expect(linksFile.fields).toEqual(field("categories", { fields: field("links", { fields: urls }) }));
    });

    it.each(["/", "/piano/?q=a#b", "http://localhost:8080", "https://[::1]/", "https://example.org?q=a%20b#c"])(
        "accepts %s in the CMS and build",
        (url) => {
            expect(LINK_URL_PATTERN.test(url)).toBe(true);
            expect(LinkSchema.safeParse({ name: "Example", url }).success).toBe(true);
        },
    );
    it.each([
        "http://",
        "https:///path",
        "https://?query",
        "https://#fragment",
        "http://:80",
        "https://example.org:65536",
        "http://bad host",
        "http://host/a b",
        "https://host\\path",
        "//external",
        "/\\external",
        "/a b",
        "javascript:alert(1)",
    ])("rejects %s in the CMS and build", (url) => {
        expect(LINK_URL_PATTERN.test(url)).toBe(false);
        expect(LinkSchema.safeParse({ name: "Example", url }).success).toBe(false);
    });
});

describe("resolveCategoryIcon", () => {
    it("accepts real icon names and old category keys", () => {
        expect(resolveCategoryIcon("link-2-line")).toBe("link-2-line");
        expect(resolveCategoryIcon("this-is-my")).toBe("link-2-line");
        expect(resolveCategoryIcon("unknown")).toBeNull();
        expect(resolveCategoryIcon("toString")).toBeNull();
    });
});
