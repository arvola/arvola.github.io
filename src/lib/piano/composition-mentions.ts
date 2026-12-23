import { z } from "astro/zod";
import { repertoire } from "./catalogue.ts";
import { compositionName, compositionUrl, compositionIds } from "./presentation.ts";
import { decodePayload, replaceMarkers } from "./markers.ts";

const mention = z.object({
    work: z.string().min(1),
    display: z.enum(["full", "short", "catalogue", "custom"]).default("full"),
    custom: z.string().trim().nullish(),
    link: z.boolean().default(true),
});

export function resolveMention(data: unknown) {
    const { work, display, custom, link } = mention.parse(data);
    const piece = repertoire.get(work);
    if (!piece) throw new Error(`Unknown composition "${work}". Check Piano settings → Repertoire.`);
    const labels = {
        full: compositionName(piece),
        short: piece.title,
        catalogue: piece.catalogue || piece.title,
        custom: custom || piece.title,
    };
    return { id: work, text: labels[display], href: link ? compositionUrl(work) : undefined };
}

export function renderMentions(html: string, selected: string[] = []) {
    const inline: string[] = [];
    const body = replaceMarkers(html, ["composition"], (payload) => {
        const { id, text, href } = resolveMention(decodePayload(payload));
        inline.push(id);
        const label = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
        return href ? `<a href="${href}">${label}</a>` : label;
    });
    return { html: body, ids: compositionIds(selected, inline) };
}
