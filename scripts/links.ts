/*
This script loads links from a Google Sheet and saves them to this codebase.

It expects the SHEET_ID and GOOGLE_API_KEY environment variables to be set.
 */

import "dotenv/config";
import { GoogleSpreadsheet } from "google-spreadsheet";
import * as path from "node:path";
import * as fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp, { type Sharp } from "sharp";
import { createHash } from "node:crypto";
import type { Category, Link } from "../src/data.ts";
import { isIconColor } from "../src/icons.ts";
import { kebabCase } from "change-case";
import { glob } from "glob";

interface ProcessLink extends Link {
    process?: "crop" | "extend";
}

// Directory for saving images
const dir = path.join(
    fileURLToPath(new URL("..", import.meta.url)),
    "src",
    "links",
);
// Path to the JSON data to be saved
const dataPath = path.join(
    fileURLToPath(new URL("..", import.meta.url)),
    "src",
    "data.json",
);

if (!process.env.SHEET_ID || !process.env.GOOGLE_API_KEY) {
    throw new Error(
        "The SHEET_ID and GOOGLE_API_KEY environment variables must be set.",
    );
}

const doc = new GoogleSpreadsheet(process.env.SHEET_ID, {
    apiKey: process.env.GOOGLE_API_KEY,
});

// Used for cropping to a circle shape
const circle = Buffer.from('<svg><circle r="64" cx="64" cy="64"/></svg>');

(async () => {
    await fs.mkdir(dir, { recursive: true });
    const previousData = await readExistingData();
    await doc.loadInfo();
    const sheet = doc.sheetsByIndex[0];
    const rows = await sheet.getRows();
    const items = rows
        .map((it) => it.toObject())
        .filter((it) => it.url?.trim()) as ProcessLink[];

    let data: Category[] = [];
    for (let it of items) {
        let logo: string = "";
        if (it.logo) {
            // The images are cached based on a hash.
            let logoHash = hash(it.logo, it.process);
            let imgName =
                convertName(it.name) +
                "-" +
                logoHash;
            let imgPath = path.join(dir, imgName);
            let exists = await glob(imgPath + ".*");

            // If the image already exists, just use that.
            if (exists.length > 0) {
                logo = path.basename(exists[0]);
            } else {
                try {
                    logo = await processLogo(imgPath, imgName, it.logo, it.process);
                } catch (error) {
                    const previousLogo = await findExistingLogo(previousData, it);
                    if (previousLogo) {
                        logo = previousLogo;
                    }
                    console.warn(
                        `Warning: could not process logo for "${it.name}": ${errorMessage(error)}${previousLogo ? `; keeping ${previousLogo}` : ""}`,
                    );
                }
            }
        }
        it.logo = logo;
        const previousLink = findPreviousLink(previousData, it);
        const icon = it.icon?.trim() || previousLink?.icon;
        if (icon) {
            it.icon = icon;
        } else {
            delete it.icon;
        }

        const rawColor = it.iconColor?.trim();
        if (isIconColor(rawColor)) {
            it.iconColor = rawColor;
        } else if (isIconColor(previousLink?.iconColor)) {
            it.iconColor = previousLink.iconColor;
        } else {
            delete it.iconColor;
        }

        let cat = data.find((c) => c.title === it.category);
        if (!cat) {
            cat = {
                title: it.category,
                icon: convertName(it.category),
                links: [],
            };
            data.push(cat);
        }

        cat.links.push(it);
    }

    await fs.writeFile(dataPath, JSON.stringify(data, null, 2) + "\n");
})().catch((error) => {
    console.error(`Failed to update links: ${errorMessage(error)}`);
    process.exitCode = 1;
});

function errorMessage(error: unknown) {
    return error instanceof Error ? error.message : String(error);
}

async function readExistingData(): Promise<Category[]> {
    try {
        return JSON.parse(await fs.readFile(dataPath, "utf8")) as Category[];
    } catch (error) {
        if (error instanceof Error && "code" in error && error.code === "ENOENT") {
            return [];
        }
        throw error;
    }
}

function findPreviousLink(data: Category[], link: ProcessLink) {
    return data
        .find((category) => category.title === link.category)
        ?.links.find((item) => item.name === link.name);
}

async function findExistingLogo(data: Category[], link: ProcessLink) {
    const previousLink = findPreviousLink(data, link);
    if (previousLink?.logo) {
        try {
            await fs.access(path.join(dir, previousLink.logo));
            return path.basename(previousLink.logo);
        } catch {
            // Fall through and look for an asset left by an earlier refresh.
        }
    }

    const existing = await glob(
        path.join(dir, `${convertName(link.name)}-*.*`),
    );
    return existing.length > 0 ? path.basename(existing[0]) : undefined;
}

function hash(logo: string, process?: ProcessLink["process"]) {
    return createHash("md5")
        .update(logo + process)
        .digest("hex");
}

function convertName(name: string) {
    return kebabCase(name.replaceAll(/[^a-zA-Z0-9 -]/g, ""))
}

async function processLogo(imgPath: string, imgName: string, logo: string, process?: ProcessLink["process"]) {
    let img: Sharp | undefined;
    // Support for data URI images
    if (logo.startsWith("data:image")) {
        let buf = Buffer.from(
            logo.split("base64,").pop() ?? "",
            "base64",
        );
        img = sharp(buf);
    } else if (logo.startsWith("http")) {
        const response = await fetch(logo);
        if (!response.ok) {
            throw new Error(`image request failed with HTTP ${response.status}`);
        }
        img = sharp(await response.arrayBuffer());
    }

    if (!img) {
        throw new Error(`Unsupported image source: ${logo}`);
    }

    const meta = await img.metadata();
    // Default to the same format, but it may get changed if transparency needs to be added.
    let ext = meta.format;
    if (!ext) {
        throw new Error("image format could not be determined");
    }

    let out: Sharp;
    if (process === "crop") {
        out = img
            .resize({
                fit: "inside",
                width: 128,
                height: 128,
            })
            .composite([
                {
                    input: circle,
                    blend: "dest-in",
                },
            ]);
        ext = "png";
    } else if (process === "extend") {
        // Extend makes the background a bit bigger for better cropping to a circle
        if (!meta.width) {
            throw new Error("image width could not be determined");
        }
        let extend = Math.floor(meta.width * 0.1);
        out = img.extend({
            extendWith: "background",
            top: extend,
            right: extend,
            bottom: extend,
            left: extend,
        });

        out = sharp(await out.toBuffer());
        out.resize({
            fit: "inside",
            width: 128,
            height: 128,
        }).composite([
            {
                input: circle,
                blend: "dest-in",
            },
        ]);
        ext = "png";
    } else {
        out = img.resize({
            fit: "inside",
            width: 128,
            height: 128,
        });
    }

    await out.toFile(imgPath + "." + ext);
    return imgName + "." + ext;
}
