import settings from "../content/blogs/piano/reference-settings.json";
import { readLibrary } from "./model";

const exportsByPath = import.meta.glob<string>("../content/blogs/piano/sources/*.json", {
    eager: true,
    query: "?raw",
    import: "default",
});
const file = settings.file;
const raw = exportsByPath["../content/blogs/piano/" + file];
if (!raw) throw new Error(`Missing Zotero export "${file}" in Piano settings → Reference library.`);
export const library = readLibrary(JSON.parse(raw.replace(/^\uFEFF/, "")));
