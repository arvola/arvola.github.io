import { describe, expect, it } from "vitest";
import { repertoire } from "../src/lib/piano/catalogue.ts";
import { compositionName, presentComposition, progressOptions } from "../src/lib/piano/presentation.ts";
import { readRepertoire } from "../src/lib/piano/repertoire.ts";
import { blogCollection } from "../src/admin/blogs/collection.ts";
import { getBlog } from "../src/lib/blogs/registry.ts";
import { compositionComponent } from "../src/admin/piano/composition.ts";
import { renderMentions } from "../src/lib/piano/composition-mentions.ts";

const prelude = { id: "chopin-op28-4", title: "Prelude in E minor", catalogue: "op. 28, no. 4" };

describe("inline composition mentions", () => {
    const mention = (fields = {}) => compositionComponent.toBlock({ work: prelude.id, ...fields });
    it("uses the current title and catalogue with a link by default", () => {
        expect(renderMentions(mention()).html).toBe(
            '<a href="/piano/repertoire/#chopin-op28-4">Prelude in E minor, op. 28, no. 4</a>',
        );
        expect(renderMentions(mention({ display: "short", link: false })).html).toBe(prelude.title);
        expect(renderMentions(mention({ display: "catalogue", link: false })).html).toBe(prelude.catalogue);
        expect(renderMentions(mention({ work: "chopin-morgan", display: "catalogue", link: false })).html).toContain(
            "Morgan manuscript",
        );
    });

    it("round trips custom text and escapes it without enabling markup", () => {
        const fields = { display: "custom", custom: 'a "prelude" & <Étude> 100%', link: false };
        const raw = mention(fields);
        const match = compositionComponent.pattern.exec("Inline " + raw + ".")!;
        expect(compositionComponent.fromBlock(match)).toEqual({ work: prelude.id, ...fields });
        expect(renderMentions(raw).html).toBe('a "prelude" &amp; &lt;Étude&gt; 100%');
    });

    it("merges unlinked and repeated mentions after manual selections", () => {
        const raw = mention({ link: false }) + mention() + mention({ work: "chopin-wn63" });
        expect(renderMentions(raw, ["chopin-op9-2", "chopin-wn63"]).ids).toEqual([
            "chopin-op9-2",
            "chopin-wn63",
            prelude.id,
        ]);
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
            badge: { label: "Working on", icon: "progress-50-line" },
        });
        expect(presentComposition({})).toMatchObject({ status: "listed", tags: [], badge: undefined });
        for (const { value, label } of progressOptions.filter((option) => option.value !== "listed"))
            expect(presentComposition({ status: value }).badge?.label).toBe(label);
    });
    it("identifies each member of the prelude and new étude sets separately", () => {
        for (let n = 1; n <= 24; n++) expect(repertoire.get(`chopin-op28-${n}`)?.catalogue).toBe(`op. 28, no. ${n}`);
        for (let n = 1; n <= 3; n++) expect(repertoire.has(`chopin-b130-${n}`)).toBe(true);
        expect(repertoire.get("chopin-wn53")?.catalogue).toContain("B. 133");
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
            blogCollection(getBlog(blog)).fields?.find((field) => field.name === "compositions");
        expect(picker("woodwork")).toBeUndefined();
        expect(picker("piano")).toMatchObject({
            widget: "relation",
            multiple: true,
            file: "repertoire",
            value_field: "works.*.id",
        });
    });
});
