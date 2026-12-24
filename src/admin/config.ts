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
        editor: {
            assistant: {
                instructions: [
                    "Act as a light copyeditor. Give feedback in chat only. Do not propose changes to entry fields.",
                    "Flag clear grammar or punctuation errors and awkward wording that makes a passage hard to follow.",
                    "For each issue, quote only the words needed to locate it, briefly explain the problem, and suggest the smallest fix.",
                    "Preserve the author's meaning, voice, tone, rhythm, and deliberate informal phrasing. Leave optional style preferences alone.",
                    "Do not rewrite paragraphs or return a revised draft. Treat Markdown, links, and citations as context and preserve them.",
                    "If nothing needs attention, say so briefly.",
                ].join("\n"),
            },
        },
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
