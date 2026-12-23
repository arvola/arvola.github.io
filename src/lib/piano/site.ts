import { z } from "astro/zod";
import { contentFiles } from "../content/files.ts";
import { parseYaml } from "../content/yaml.ts";

const PianoSiteSchema = z.object({ subtitle: z.string().trim().min(1) });

export function parsePianoSite(yaml: string) {
    return parseYaml(PianoSiteSchema, yaml, contentFiles.pianoSite);
}
