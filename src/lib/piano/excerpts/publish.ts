import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { blogContentDir, getBlog } from "../../blogs/registry.ts";
import { excerptsIn, publishedExcerpt } from "./model.ts";
import { excerptFigure } from "./figure.ts";

export function postAsset(slug: string, file: string) {
    return join(blogContentDir(getBlog("piano")), slug, file);
}

// The dev server treats a dynamic endpoint as a directory with trailingSlash: always.
function assetUrl(file: string) {
    return "./" + encodeURIComponent(file) + (import.meta.env.DEV ? "/" : "");
}

export async function renderExcerpts(html: string, slug: string) {
    let result = "";
    let offset = 0;
    let count = 0;
    let hasAudio = false;
    for (const match of excerptsIn(html)) {
        result += html.slice(offset, match.index);
        offset = match.index + match[0].length;
        count++;
        try {
            const data = publishedExcerpt(match);
            const source = await readFile(postAsset(slug, data.notation.file), "utf8");
            if (data.audio) {
                data.audio = assetUrl(data.audio);
                hasAudio = true;
            }
            result += await excerptFigure(data, source, `excerpt-${count}-`, {
                score: assetUrl(data.notation.file),
                musicxml: data.musicxml && assetUrl(data.musicxml),
            });
        } catch (error) {
            throw new Error(
                `Piano article "${slug}", excerpt ${count}: ${error instanceof Error ? error.message : error}`,
                { cause: error },
            );
        }
    }
    return { html: result + html.slice(offset), hasAudio };
}
