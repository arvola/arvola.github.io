import { describe, expect, it, vi } from "vitest";
import { prelude } from "./fixtures/catalogue.ts";
import { compositionName, presentComposition, progressOptions } from "../src/lib/piano/presentation.ts";
import { readRepertoire } from "../src/lib/piano/repertoire.ts";
import { blogCollection } from "../src/admin/blogs/collection.ts";
import { getBlog } from "../src/lib/blogs/registry.ts";
import { compositionComponent } from "../src/admin/piano/composition.ts";
import { renderMentions } from "../src/lib/piano/composition-mentions.ts";

vi.mock("../src/lib/piano/catalogue.ts", () => import("./fixtures/catalogue.ts"));

describe("inline composition mentions", () => {
    const mention = (fields = {}) => compositionComponent.toBlock({ work: prelude.id, ...fields });
    it("uses the current title and catalogue with a link by default", () => {
        expect(renderMentions(mention()).html).toBe(
            '<a href="/piano/repertoire/#chopin-op28-4">Prelude in E minor, op. 28, no. 4</a>',
        );
        expect(renderMentions(mention({ display: "short", link: false })).html).toBe(prelude.title);
        expect(renderMentions(mention({ display: "catalogue", link: false })).html).toBe(prelude.catalogue);
        expect(renderMentions(mention({ work: "waltz", display: "catalogue", link: false })).html).toBe("Waltz");
    });

    it("round trips custom text and escapes it without enabling markup", () => {
        const fields = { display: "custom", custom: 'a "prelude" & <Étude> 100%', link: false };
        const raw = mention(fields);
        const match = compositionComponent.pattern.exec("Inline " + raw + ".")!;
        expect(compositionComponent.fromBlock(match)).toEqual({ work: prelude.id, ...fields });
        expect(renderMentions(raw).html).toBe("a &quot;prelude&quot; &amp; &lt;Étude&gt; 100%");
    });

    it("merges unlinked and repeated mentions after manual selections", () => {
        const raw = mention({ link: false }) + mention() + mention({ work: "etude" });
        expect(renderMentions(raw, ["waltz", "etude"]).ids).toEqual(["waltz", "etude", prelude.id]);
        expect(renderMentions(mention({ link: false })).ids).toEqual([prelude.id]);
        expect(renderMentions(mention().replaceAll("<", "&lt;")).ids).toEqual([]);
        expect(() => renderMentions(mention({ work: "missing-work" }))).toThrow(/missing-work/);
    });
});

describe("piano repertoire", () => {
    it("uses the same labels and badges for partial previews and published rows", () => {
        const partial = {
            title: "  Waltz ",
            catalogue: " op. 1  ",
            tags: [" early ", "", "early"],
            status: "working" as const,
        };
        const published = readRepertoire({ works: [{ id: "waltz", ...partial }] }).get("waltz")!;
        expect(presentComposition(partial)).toEqual(presentComposition(published));
        expect(presentComposition(partial)).toMatchObject({
            tags: ["early"],
            badge: { label: "Working on", icon: "clock-line" },
        });
        expect(presentComposition({})).toMatchObject({ status: "listed", tags: [], badge: undefined });
        for (const { value, label } of progressOptions.filter((option) => option.value !== "listed"))
            expect(presentComposition({ status: value }).badge?.label).toBe(label);
    });
    it("distinguishes works with matching titles by their stable IDs", () => {
        const other = { ...prelude, id: "other", catalogue: "op. 1" };
        const works = readRepertoire({ works: [prelude, other] });
        expect(works.get(prelude.id)?.catalogue).toBe(prelude.catalogue);
        expect(works.get(other.id)?.catalogue).toBe(other.catalogue);
    });

    it("keeps editorial order and distinguishes unmarked pieces from progress", () => {
        const works = readRepertoire({
            works: [
                prelude,
                { id: "waltz", title: "Waltz", status: "learned" },
                { id: "etude", title: "Étude", status: "working" },
            ],
        });
        expect([...works.values()].map((work) => work.status)).toEqual(["listed", "learned", "working"]);
        expect(compositionName(works.get(prelude.id)!)).toBe("Prelude in E minor, op. 28, no. 4");
        expect(compositionName(works.get("waltz")!)).toBe("Waltz");
        expect(readRepertoire({ works: null }).size).toBe(0);
    });

    it("rejects repeated or invalid anchors and invalid status values", () => {
        expect(() => readRepertoire({ works: [prelude, prelude] })).toThrow(/Duplicate composition/);
        expect(() => readRepertoire({ works: [{ ...prelude, id: "bad id" }] })).toThrow();
        expect(() => readRepertoire({ works: [{ ...prelude, status: "unknown" }] })).toThrow();
    });

    it("uses the repertoire IDs for the piano post picker only", () => {
        const picker = (blog: string) =>
            blogCollection(getBlog(blog)).fields?.find((field) => "name" in field && field.name === "compositions");
        expect(picker("woodwork")).toBeUndefined();
        expect(picker("piano")).toMatchObject({
            widget: "relation",
            multiple: true,
            file: "repertoire",
            value_field: "works.*.id",
        });
    });
});
