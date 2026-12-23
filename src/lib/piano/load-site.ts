import source from "../../content/blogs/piano/site.yml?raw";
import { parsePianoSite } from "./site.ts";

export function loadPianoSite() {
    return parsePianoSite(source);
}
