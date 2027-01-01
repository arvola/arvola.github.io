import type { ApiAsset, EditorComponentDefinition } from "@sveltia/cms";
import { excerptPattern, readExcerpt, writeExcerpt, type Excerpt } from "../../lib/piano/excerpts/model.ts";
import { excerptFigure } from "../../lib/piano/excerpts/figure.ts";
import { enhanceExcerpt } from "../../lib/piano/excerpts/player.ts";
import { keepPreviewFocus } from "../workarounds/preview.ts";
import { compositionPicker } from "./composition.ts";

let instance = 0;

export async function readScore(asset?: ApiAsset) {
    if (!asset) throw new Error("Select a score from this post’s media folder.");
    if (asset.fileObj) return asset.fileObj.text();
    const bytes = Uint8Array.from(atob(await asset.toBase64()), (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
}

export function warning(error: unknown) {
    return "⚠ " + (error instanceof Error ? error.message : String(error));
}

export const excerptComponent = {
    id: "excerpt",
    label: "Musical excerpt",
    mode: "block",
    summary: "{{caption}}",
    fields: [
        { ...compositionPicker, required: false },
        { name: "notation", label: "Notation", widget: "notation" },
        {
            name: "musicxml",
            label: "MusicXML download",
            widget: "file",
            choose_url: false,
            accept: ".musicxml,.xml",
            required: false,
            hint: "Optional companion export for an MEI score. The original notation is always downloadable.",
        },
        {
            name: "caption",
            label: "Caption",
            widget: "string",
            required: false,
            hint: "Include the measure range here if useful.",
        },
        {
            name: "audio",
            label: "Recording",
            widget: "file",
            choose_url: false,
            accept: ".mp3,.m4a,.ogg,.wav",
            required: false,
        },
        {
            name: "timings",
            label: "Recording timings",
            widget: "text",
            required: false,
            hint: "Optional JSON pairs of [quarter-note position, seconds] from the start of the excerpt. For example, [[0,0.2],[3,2.5],[6,5]].",
        },
    ],
    pattern: excerptPattern,
    fromBlock: readExcerpt,
    toBlock: writeExcerpt,
    toPreview(data: Partial<Excerpt>, getAsset) {
        if (!data.notation?.file) return "";
        const target = document.createElement("div");
        target.className = "excerpt-preview";
        target.textContent = "Engraving…";
        const score = getAsset(data.notation.file);
        const audio = data.audio ? getAsset(data.audio)?.url : undefined;
        const musicxml = data.musicxml ? getAsset(data.musicxml)?.url : undefined;
        async function preview() {
            target.innerHTML = await excerptFigure(
                { ...data, audio },
                await readScore(score),
                `preview-${++instance}-`,
                { score: score?.url, musicxml },
            );
            if (audio) {
                enhanceExcerpt(target);
                keepPreviewFocus(target);
                target.addEventListener("Unmount", () => target.querySelector("audio")?.pause());
            }
        }
        void preview().catch((error) => {
            target.textContent = warning(error);
        });
        return target;
    },
} satisfies EditorComponentDefinition;
