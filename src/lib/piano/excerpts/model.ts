import { z } from "astro/zod";
import { escape as escapeHtml, unescape as unescapeHtml } from "html-escaper";
import { optionalField } from "../../content/fields.ts";
import { decodePayload, encodePayload } from "../markers.ts";

const text = optionalField(z.string().trim());
const notation = z.object({
    file: z.string().min(1),
    highlights: z.array(z.string().min(1)).default([]),
});
export type Notation = z.infer<typeof notation>;

const fields = z.object({
    work: text,
    notation,
    musicxml: text,
    caption: text,
    audio: text,
    timings: text,
});
export type Excerpt = z.infer<typeof fields>;

// Leave asset references visible so Sveltia can replace temporary blob URLs on save.
export const excerptPattern =
    /^<div data-piano-excerpt="v1:([^"<>]+)" data-score="([^"<>\r\n]*)" data-audio="([^"<>\r\n]*)"(?: data-musicxml="([^"<>\r\n]*)")?><\/div>$/m;

export function writeExcerpt({ notation, audio, musicxml, ...data }: Partial<Excerpt>) {
    const payload = encodePayload({ ...data, highlights: notation?.highlights ?? [] });
    return (
        '<div data-piano-excerpt="v1:' +
        payload +
        '" data-score="' +
        escapeHtml(notation?.file ?? "") +
        '" data-audio="' +
        escapeHtml(audio ?? "") +
        (musicxml ? '" data-musicxml="' + escapeHtml(musicxml) : "") +
        '"></div>'
    );
}

export function readExcerpt([, payload, score, audio, musicxml]: RegExpMatchArray) {
    const { highlights, ...data } = decodePayload(payload);
    return {
        work: data.work,
        caption: data.caption,
        timings: data.timings,
        musicxml: unescapeHtml(musicxml ?? ""),
        notation: { file: unescapeHtml(score), highlights },
        audio: unescapeHtml(audio),
    };
}

const filename = /^[^/\\:?#%\0]+$/;
export function publishedExcerpt(match: RegExpMatchArray) {
    const data = fields.parse(readExcerpt(match));
    const file = data.notation.file;
    if (!filename.test(file) || !/\.(mei|musicxml|xml)$/i.test(file))
        throw new Error("Select an MEI or MusicXML file in the post folder.");
    if (
        data.musicxml &&
        (!/\.mei$/i.test(file) || !filename.test(data.musicxml) || !/\.(musicxml|xml)$/i.test(data.musicxml))
    )
        throw new Error("Choose a companion MusicXML file in the post folder for an MEI score.");
    if (data.audio && (!filename.test(data.audio) || !/\.(mp3|m4a|ogg|wav)$/i.test(data.audio)))
        throw new Error("Select an MP3, M4A, OGG or WAV file in the post folder.");
    return data;
}

export function excerptsIn(html: string) {
    // The rendered article can have adjacent HTML, unlike the line-based editor.
    return html.matchAll(new RegExp(excerptPattern.source.slice(1, -1), "g"));
}

const point = z.tuple([z.number().nonnegative(), z.number().nonnegative()]);
export type Timing = z.infer<typeof point>;

export function readTimings(input?: string): Timing[] {
    if (!input?.trim()) return [];
    const pairs = z.array(point).min(1);
    const parsed = z.union([pairs, z.object({ version: z.literal(1), timings: pairs })]).safeParse(JSON.parse(input));
    if (!parsed.success) throw new Error("Use pairs of [quarter-note position, seconds] for timings.");
    const timings = Array.isArray(parsed.data) ? parsed.data : parsed.data.timings;
    if (timings[0][0] !== 0) throw new Error("Start the timing map at score position 0.");
    for (const [i, [position, time]] of timings.entries()) {
        if (i && (position <= timings[i - 1][0] || time <= timings[i - 1][1]))
            throw new Error("Score positions and recording times must both increase.");
    }
    return timings;
}

// Interpolate between known beats, never extrapolate beyond the last recorded cue.
export function secondsAt(position: number, timings: Timing[]) {
    const i = timings.findIndex(([q]) => q >= position);
    if (i === -1) return;
    const [q, t] = timings[i];
    if (q === position) return t;
    const [prevQ, prevT] = timings[i - 1];
    return prevT + ((position - prevQ) / (q - prevQ)) * (t - prevT);
}
