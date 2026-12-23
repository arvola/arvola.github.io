import { defineConfig } from "astro/config";
import postcssNested from "postcss-nested";

export default defineConfig({
    site: "https://arvola.com",
    trailingSlash: "always",
    image: { service: { entrypoint: "./src/lib/photos/photo-service.ts" } },
    // Compression drops the line-break whitespace between text and inline tags (e.g. "icons by<a>"), keep it as authored.
    compressHTML: false,
    vite: {
        css: {
            postcss: {
                plugins: [postcssNested()],
            },
        },
        build: {
            // Astro builds for `esnext`, keep Vite's default "baseline widely available" browsers instead,
            // so CSS still gets vendor prefixes and syntax lowering like before.
            target: ["chrome111", "edge111", "firefox114", "safari16.4", "ios16.4"],
        },
    },
});
