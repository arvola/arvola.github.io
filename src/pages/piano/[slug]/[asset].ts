import { readFile } from "node:fs/promises";
import type { APIRoute, GetStaticPaths } from "astro";
import { getPublishedPosts } from "../../../lib/blogs/content.ts";
import { getBlog } from "../../../lib/blogs/registry.ts";
import { excerptsIn, publishedExcerpt } from "../../../lib/piano/excerpts/model.ts";
import { postAsset } from "../../../lib/piano/excerpts/publish.ts";

// Publish only assets referenced by published posts, never the whole media folder.
export const getStaticPaths = (async () => {
    const posts = await getPublishedPosts(getBlog("piano"));
    return posts.flatMap((post) => {
        const assets = new Set<string>();
        for (const match of excerptsIn(post.rendered?.html ?? "")) {
            const { audio, notation, musicxml } = publishedExcerpt(match);
            assets.add(notation.file);
            if (musicxml) assets.add(musicxml);
            if (audio) assets.add(audio);
        }
        return Array.from(assets, (asset) => ({
            params: { slug: post.id, asset },
            props: { file: postAsset(post.id, asset) },
        }));
    });
}) satisfies GetStaticPaths;

const mime: Record<string, string> = {
    mei: "application/mei+xml",
    musicxml: "application/vnd.recordare.musicxml+xml",
    xml: "application/vnd.recordare.musicxml+xml",
    mp3: "audio/mpeg",
    m4a: "audio/mp4",
    ogg: "audio/ogg",
    wav: "audio/wav",
};

export const GET: APIRoute<{ file: string }> = async ({ props }) => {
    const type = mime[props.file.split(".").pop()!.toLowerCase()];
    return new Response(await readFile(props.file), { headers: { "Content-Type": type } });
};
