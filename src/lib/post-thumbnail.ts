import { posix } from "node:path";
import type { ImageMetadata } from "astro";
import { figurePattern, readFigure } from "../admin/components/figure.ts";
import type { BlogPost } from "./blog-content.ts";

const photos = import.meta.glob<ImageMetadata>("/src/content/blogs/**/*.{avif,gif,jpeg,jpg,png,webp}", {
    import: "default",
});
const figures = new RegExp(figurePattern, "gm");

function decodeImagePath(path: string) {
    try {
        return decodeURI(path);
    } catch {
        return path;
    }
}

/** Use the first bundled image in the article's rendered content. */
export async function getPostThumbnail(post: BlogPost) {
    if (!post.filePath) return;

    const folder = posix.dirname(post.filePath.replaceAll("\\", "/"));
    for (const source of post.rendered?.metadata?.imagePaths ?? []) {
        const imagePath = decodeImagePath(source);
        const load = photos[posix.join("/", folder, imagePath)] ?? photos[posix.join("/", folder, source)];
        if (!load) continue;

        const figure = Array.from((post.body ?? "").matchAll(figures), readFigure)
            .find((photo) => posix.normalize(decodeImagePath(photo.src)) === posix.normalize(imagePath));
        return { src: await load(), alt: figure?.alt ?? "" };
    }
}
