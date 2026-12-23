import source from "../../content/home/links.yml?raw";
import { parseLinks } from "./links.ts";

export function loadLinks() {
    return parseLinks(source);
}
