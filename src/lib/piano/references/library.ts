import { z } from "astro/zod";
import { contentFiles } from "../../content/files.ts";
import { validateContent, parseJson } from "../../content/validate.ts";
import settings from "../../../content/blogs/piano/reference-settings.json";
import { readLibrary } from "./model.ts";

const exportsByPath = import.meta.glob<string>("../../../content/blogs/piano/sources/*.json", {
    eager: true,
    query: "?raw",
    import: "default",
});
const { file } = validateContent(
    z.object({ file: z.string().trim().min(1) }),
    settings,
    contentFiles.referenceSettings,
);
const raw = exportsByPath["../../../content/blogs/piano/" + file];
if (!raw) throw new Error(`Missing Zotero export "${file}" in Piano settings → Reference library.`);
export const library = readLibrary(parseJson(raw, file), file);
