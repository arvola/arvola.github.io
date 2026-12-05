/*
This script loads links from a Google Sheet and saves them to this codebase.

It expects the SHEET_ID and GOOGLE_API_KEY environment variables to be set.
 */

import "dotenv/config";
import { GoogleSpreadsheet } from "google-spreadsheet";
import * as path from "node:path";
import * as fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { Category, Link } from "../src/data.ts";
import { isIconColor } from "../src/icons.ts";
import { kebabCase } from "change-case";

interface SheetRow {
    category?: string;
    name?: string;
    subtitle?: string;
    url?: string;
    icon?: string;
    iconColor?: string;
}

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

(async () => {
    const previousData = await readExistingData();
    await doc.loadInfo();
    const sheet = doc.sheetsByIndex[0];
    const rows = await sheet.getRows();
    const items = rows
        .map((it) => it.toObject() as SheetRow)
        .filter((it): it is SheetRow & { url: string } => Boolean(it.url?.trim()));

    let data: Category[] = [];
    for (let it of items) {
        const category = it.category ?? "";
        const name = it.name ?? "";
        const previousLink = findPreviousLink(previousData, category, name);
        const link: Link = {
            category,
            name,
            subtitle: it.subtitle ?? "",
            url: it.url,
        };

        const icon = it.icon?.trim() || previousLink?.icon;
        if (icon) {
            link.icon = icon;
        }

        const rawColor = it.iconColor?.trim();
        if (isIconColor(rawColor)) {
            link.iconColor = rawColor;
        } else if (isIconColor(previousLink?.iconColor)) {
            link.iconColor = previousLink.iconColor;
        }

        let cat = data.find((c) => c.title === link.category);
        if (!cat) {
            cat = {
                title: link.category,
                icon: convertName(link.category),
                links: [],
            };
            data.push(cat);
        }

        cat.links.push(link);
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

function findPreviousLink(data: Category[], categoryTitle: string, linkName: string) {
    return data
        .find((category) => category.title === categoryTitle)
        ?.links.find((item) => item.name === linkName);
}

function convertName(name: string) {
    return kebabCase(name.replaceAll(/[^a-zA-Z0-9 -]/g, ""));
}
