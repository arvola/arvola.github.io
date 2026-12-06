import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { figureComponent } from "../src/admin/components/figure.ts";
import { galleryComponent } from "../src/admin/components/gallery.ts";

const photo = {
    src: "shelf (detail).jpg",
    alt: 'A "cherry" shelf & a [label] with a \\ and *marks*.',
    caption: 'A "caption" & <detail> with a literal &amp;.',
};

describe("figure editor component", () => {
    it("stores an Astro-compatible Markdown image and escapes alt text and caption independently", () => {
        const block = figureComponent.toBlock(photo);

        expect(block).toBe([
            "<figure>",
            "",
            String.raw`![A \"cherry\" shelf \& a \[label\] with a \\ and \*marks\*.](<shelf \(detail\).jpg>)`,
            "",
            "<figcaption>A &quot;caption&quot; &amp; &lt;detail&gt; with a literal &amp;amp;.</figcaption>",
            "</figure>",
        ].join("\n"));
        expect(figureComponent.fromBlock(block.match(figureComponent.pattern)!)).toEqual(photo);
    });

    it("omits an empty caption and handles an unset image", () => {
        const block = figureComponent.toBlock({ src: "back.jpg", alt: "Back", caption: "" });

        expect(block).toBe("<figure>\n\n![Back](back.jpg)\n\n</figure>");
        expect(figureComponent.fromBlock(block.match(figureComponent.pattern)!)).toEqual({
            src: "back.jpg",
            alt: "Back",
            caption: "",
        });
        expect(figureComponent.toBlock({})).toBe("");
    });

    it("keeps multiline alt text inside a single Markdown image line", () => {
        const block = figureComponent.toBlock({
            src: "back.jpg",
            alt: "A cherry shelf \r\n  with a cutout.\n\n[Detail]",
        });

        expect(figureComponent.fromBlock(block.match(figureComponent.pattern)!)).toEqual({
            src: "back.jpg",
            alt: "A cherry shelf with a cutout. [Detail]",
            caption: "",
        });
    });
});

describe("gallery editor component", () => {
    it("preserves the order, alt text, and optional captions of its photos", () => {
        const second = { src: "back.jpg", alt: "Back", caption: "" };
        const block = galleryComponent.toBlock({ items: [photo, second] });

        expect(block).toBe([
            '<div class="gallery">',
            figureComponent.toBlock(photo),
            figureComponent.toBlock(second),
            "</div>",
        ].join("\n"));
        const windowsBlock = block.replaceAll("\n", "\r\n");
        expect(galleryComponent.fromBlock(windowsBlock.match(galleryComponent.pattern)!)).toEqual({
            items: [photo, second],
        });
        expect(galleryComponent.toBlock({ items: [{ alt: "Image not chosen yet" }] })).toBe("");
    });

    it("reads and reproduces the existing sample gallery", () => {
        const post = readFileSync("src/content/blogs/woodwork/shrine/index.md", "utf8").replaceAll("\r\n", "\n");
        const match = post.match(galleryComponent.pattern)!;
        const data = galleryComponent.fromBlock(match);

        expect(data.items.map(({ src }) => src)).toEqual(["back.jpg", "oops.jpg"]);
        expect(galleryComponent.toBlock(data)).toBe(match[0]);
    });
});
