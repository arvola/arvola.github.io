import { describe, expect, it } from "vitest";
import { PostSchema } from "../src/lib/blogs/posts.ts";
import { parseJson } from "../src/lib/content/validate.ts";
import { parseLinks } from "../src/lib/home/links.ts";
import { readRepertoire } from "../src/lib/piano/repertoire.ts";
import { parsePianoSite } from "../src/lib/piano/site.ts";
import { readFigures } from "../src/lib/photos/figure.ts";
import { galleryComponent } from "../src/admin/blogs/gallery.ts";

describe("CMS content", () => {
    it("loads the current repertoire using the catalogue schema", async () => {
        await expect(import("../src/lib/piano/catalogue.ts")).resolves.toHaveProperty("repertoire");
    });

    it.each([null, "", undefined])("normalizes cleared fields (%s) across content types", (blank) => {
        const post = PostSchema.parse({ title: "Test", date: "2026-01-01", tags: blank, summary: blank, draft: blank });
        expect(post).toMatchObject({ tags: [], draft: false, summary: undefined });
        const [category] = parseLinks(JSON.stringify({ categories: [{ title: "Books", links: blank }] }));
        expect(category.links).toEqual([]);
        const works = readRepertoire({ works: [{ id: "one", title: "One", tags: blank, catalogue: blank }] });
        expect(works.get("one")).toMatchObject({ tags: [], catalogue: undefined });
    });

    it("reports the file and field when YAML or JSON data is invalid", () => {
        expect(() => parsePianoSite("subtitle: []")).toThrow(/site\.yml.*\n.*subtitle/);
        expect(() => readRepertoire({ works: [{ id: "one", title: 42 }] })).toThrow(
            /repertoire\.json.*\n.*works\.0\.title/,
        );
        expect(() => readRepertoire([])).toThrow(/repertoire\.json.*\n.*\(root\)/);
    });

    it("accepts a byte order mark and identifies malformed JSON exports", () => {
        expect(parseJson("\uFEFF[]", "collection.json")).toEqual([]);
        expect(() => parseJson("[", "collection.json")).toThrow(/collection\.json is not valid JSON/);
    });

    it("extracts thumbnail metadata from a gallery written by the editor", () => {
        const items = [
            { src: "one (1).jpg", alt: "[one]", caption: "A & B" },
            { src: "two.jpg", alt: "two", caption: "" },
        ];
        const body = "Text\n\n" + galleryComponent.toBlock({ items }) + "\n\nMore text.";
        expect(readFigures(body)).toEqual(items);
    });
});
