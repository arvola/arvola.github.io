import type { CmsConfig } from "@sveltia/cms";
import { BLOGS } from "../lib/blogs/registry.ts";
import { blogCollection } from "./blogs/collection.ts";
import { homeCollection } from "./home/collection.ts";
import { pianoSettings } from "./piano/collection.ts";

const photo = { format: "webp", width: 2560, height: 2560, quality: 90 } as const;

export function buildCmsConfig(): CmsConfig {
    return {
        load_config_file: false,
        app_title: "Arvola Admin",
        logo: { src: "/android-chrome-192x192.png" },
        backend: {
            name: "github",
            repo: "arvola/arvola.github.io",
            branch: "main",
            auth_type: "additions",
            base_url: "https://sveltia.arvola.com",
        },
        media_folder: "public/uploads",
        media_libraries: {
            all: { transformations: { jpeg: photo, png: photo, webp: photo, heic: photo, avif: photo } },
        },
        public_folder: "/uploads",
        collections: [homeCollection, ...BLOGS.map(blogCollection), pianoSettings],
    };
}
