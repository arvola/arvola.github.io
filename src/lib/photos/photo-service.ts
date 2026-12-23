import sharp from "astro/assets/services/sharp";

// Markdown images have an index in Astro's content layer. Leave explicit
// <Image> layouts (including the blog index thumbnails) in charge of their sizes.
export default {
    ...sharp,
    validateOptions(options, config, logger) {
        const { src } = options;
        if (typeof src !== "string" && options.index != null && src.format !== "gif" && src.format !== "svg") {
            const width = Math.min(src.width, 2048);
            options.width = width;
            options.height = Math.round((width * src.height) / src.width);
            options.format = "webp";
            options.quality = 82;
            options.widths = [128, 256, 640, 960, 1440, 2048];
            // sizes="auto" gives lazy images a 300px intrinsic width inside fit-content figures.
            options.sizes = "(max-width: 50rem) calc(100vw - 2rem), 48rem";
        }
        return sharp.validateOptions!(options, config, logger);
    },
} satisfies typeof sharp;
