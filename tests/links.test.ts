import { describe, expect, it } from "vitest";
import { ICONS, resolveCategoryIcon } from "../src/lib/icons.ts";
import { loadLinks } from "../src/lib/home/load-links.ts";
import { parseLinks } from "../src/lib/home/links.ts";

describe("links.yml", () => {
    const categories = loadLinks();

    it("contains all categories and links", () => {
        expect(categories).toHaveLength(7);
        const links = categories.flatMap((cat) => cat.links);
        expect(links).toHaveLength(34);
        expect(links.map((link) => link.name)).not.toContain("Arvola Piano");
        expect(links.map((link) => link.name)).not.toContain("Woodworking Blog");
    });

    it("uses real icon names", () => {
        for (const cat of categories) {
            expect(cat.icon && cat.icon in ICONS, `category ${cat.title}`).toBe(true);
            for (const link of cat.links) {
                expect(link.icon && link.icon in ICONS, `link ${link.name}`).toBe(true);
            }
        }
    });
});

describe("parseLinks", () => {
    it("fills in defaults and treats empty optional fields as missing", () => {
        const [cat] = parseLinks(`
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
        expect(parseLinks("categories:\n  - title: No links\n")[0].links).toEqual([]);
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
        ).toThrow(/categories\.0\.links\.0\.url: URL must start with http:\/\/ or https:\/\//);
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

describe("resolveCategoryIcon", () => {
    it("accepts real icon names and old category keys", () => {
        expect(resolveCategoryIcon("link-2-line")).toBe("link-2-line");
        expect(resolveCategoryIcon("this-is-my")).toBe("link-2-line");
        expect(resolveCategoryIcon("unknown")).toBeNull();
        expect(resolveCategoryIcon("toString")).toBeNull();
    });
});
