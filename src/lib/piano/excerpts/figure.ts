import { escape as escapeHtml } from "html-escaper";
import { resolveMention } from "../composition-mentions.ts";
import { readTimings, type Excerpt } from "./model.ts";

function measureLabel(measures: string[]) {
    if (!measures.length || measures.some((n) => !n)) return "";
    if (measures.length === 1) return "measure " + measures[0];
    const consecutive = measures.every((n, i) => Number(n) === Number(measures[0]) + i);
    return "measures " + (consecutive ? measures[0] + "–" + measures.at(-1) : measures.join(", "));
}

function download(url: string, format: string, label: string) {
    return `<a href="${escapeHtml(url)}" download aria-label="Download ${format} – ${label}">${format}</a>`;
}

export async function excerptFigure(
    data: Partial<Excerpt>,
    source: string,
    prefix: string,
    urls: { score?: string; musicxml?: string } = {},
) {
    const { engrave } = await import("./engrave.ts");
    const { work, caption, audio, timings, notation } = data;
    const piece = work ? resolveMention({ work }) : undefined;
    const points = audio ? readTimings(timings) : [];
    const { svg, measures } = await engrave(source, prefix, notation?.highlights, points);
    const range = measureLabel(measures);
    const number = prefix.match(/^excerpt-(\d+)-$/)?.[1];
    const fallback = !range && number ? "Musical excerpt " + number : "Musical excerpt";
    const label = escapeHtml([piece?.text || fallback, range].filter(Boolean).join(", "));
    const composition = piece ? ` data-composition-id="${escapeHtml(piece.id)}"` : "";
    const links = [];
    if (urls.score) links.push(download(urls.score, /\.mei$/i.test(notation?.file ?? "") ? "MEI" : "MusicXML", label));
    if (urls.musicxml) links.push(download(urls.musicxml, "MusicXML", label));
    const downloads = links.length ? `<div class="excerpt-downloads">Download score · ${links.join(" · ")}</div>` : "";

    return (
        `<figure class="piano-excerpt"${composition}>` +
        `<div class="excerpt-score" role="${points.length ? "group" : "img"}" aria-label="${label}">${svg}</div>` +
        (audio
            ? `<audio controls preload="none" aria-label="Recording – ${label}" src="${escapeHtml(audio)}"></audio>`
            : "") +
        (caption || downloads ? `<figcaption>${escapeHtml(caption ?? "")}${downloads}</figcaption>` : "") +
        "</figure>"
    );
}
