import CMS from "@sveltia/cms";
import { describe, expect, it, vi } from "vitest";
import { blogCollection } from "../src/admin/blogs/collection.ts";
import { explainersFile, pianoSettings, repertoireFile } from "../src/admin/piano/collection.ts";
import { explainerComponent } from "../src/admin/piano/explainer.ts";
import { BLOGS } from "../src/lib/blogs/registry.ts";

vi.mock("@sveltia/cms", () => ({
    React: {},
    default: {
        registerFieldType: vi.fn(),
        registerEditorComponent: vi.fn(),
        registerPreviewStyle: vi.fn(),
        registerPreviewTemplate: vi.fn(),
        init: vi.fn(),
    },
}));

const photos = ["figure", "gallery"];
const piano = [...photos, "citation", "note", "composition", "explainer", "excerpt"];

describe("CMS setup", () => {
    it("links the explainer picker to the rich text library in piano settings", () => {
        expect(pianoSettings.files).toContain(explainersFile);
        expect(explainersFile.fields).toMatchObject([
            {
                name: "terms",
                fields: [
                    { name: "term" },
                    { name: "id" },
                    { name: "explanation", widget: "richtext", format: "markdown", editor_components: [] },
                ],
            },
        ]);
        expect(explainerComponent.fields).toMatchObject([
            {
                widget: "relation",
                collection: pianoSettings.name,
                file: explainersFile.name,
                value_field: "terms.*.id",
            },
            { name: "custom", required: false },
        ]);
    });

    it("enables photos on every blog, piano dialogs on piano posts and citations in repertoire notes", () => {
        for (const blog of BLOGS) {
            const body = blogCollection(blog).fields?.find((field) => "name" in field && field.name === "body");
            expect(body).toMatchObject({ editor_components: blog.id === "piano" ? piano : photos });
        }
        const works = repertoireFile.fields?.find((field) => "name" in field && field.name === "works");
        expect(works).toMatchObject({
            fields: expect.arrayContaining([
                expect.objectContaining({ name: "notes", editor_components: ["citation"] }),
            ]),
        });
    });

    it("registers the components and scoped previews before initializing the editor", async () => {
        await import("../src/admin/main.ts");
        const init = vi.mocked(CMS.init);
        expect(CMS.registerFieldType).toHaveBeenCalledWith("notation", expect.any(Function));
        expect(CMS.registerFieldType).toHaveBeenCalledBefore(init);
        expect(vi.mocked(CMS.registerEditorComponent).mock.calls.map(([component]) => component.id)).toEqual(piano);
        const scopes = [
            ...BLOGS.map(({ id }) => ({ collection: id })),
            { collection: "data", file: "links" },
            { collection: "piano-settings", file: "repertoire" },
        ];
        expect(CMS.registerPreviewTemplate).toHaveBeenCalledTimes(scopes.length);
        expect(CMS.registerPreviewStyle).toHaveBeenCalledTimes(scopes.length);
        for (const scope of scopes) {
            const name = "file" in scope ? scope.file : scope.collection;
            expect(CMS.registerPreviewTemplate).toHaveBeenCalledWith(name, expect.any(Function));
            expect(CMS.registerPreviewStyle).toHaveBeenCalledWith(expect.any(String), { raw: true, ...scope });
        }
        expect(init).toHaveBeenCalledTimes(1);
        expect(CMS.registerEditorComponent).toHaveBeenCalledBefore(init);
        expect(CMS.registerPreviewStyle).toHaveBeenCalledBefore(init);
        expect(CMS.registerPreviewTemplate).toHaveBeenCalledBefore(init);
    });
});
