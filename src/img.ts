/**
 * Simple cache to keep images in memory after first load.
 */
const imgCache: Record<string, HTMLImageElement> = {};

/**
 * Load an image from a URL and apply optional transformations.
 */
export function img(src: string): HTMLImageElement | Promise<HTMLImageElement> {
    if (imgCache[src]) {
        return imgCache[src];
    }

    return new Promise<HTMLImageElement>((resolve) => {
        const im = new Image();
        im.src = src;
        im.addEventListener(
            "load",
            () => {
                imgCache[src] = im;
                resolve(im);
            },
            { once: true },
        );
    });
}
