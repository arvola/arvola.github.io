import { DOMParser, XMLSerializer, type Element as XmlElement } from "@xmldom/xmldom";
import { VerovioToolkit } from "verovio/esm";
import createModule from "verovio/wasm";
import { secondsAt, type Timing } from "./model.ts";

let wasm: ReturnType<typeof createModule> | undefined;

const tags = new Set("svg g defs desc path use ellipse circle line polyline polygon rect text tspan title".split(" "));
const attributes = new Set(
    (
        "class data-id data-class viewBox xmlns transform x y x1 x2 y1 y2 cx cy r rx ry width height d points " +
        "stroke-width stroke-linecap stroke-linejoin stroke-dasharray fill-rule text-anchor font-size font-style " +
        "font-family font-weight dx dy dominant-baseline opacity"
    ).split(" "),
);

// Only allow drawing primitives and local glyph references in the inline SVG.
// Prefix glyph IDs even if the same score is used twice in one article.
function clean(element: XmlElement, prefix: string) {
    for (const attr of Array.from(element.attributes)) {
        const { name, value } = attr;
        if (name === "id" && /^[\w.-]+$/.test(value)) element.setAttribute(name, prefix + value);
        else if (name === "href" && /^#[\w.-]+$/.test(value)) element.setAttribute(name, "#" + prefix + value.slice(1));
        else if ((name === "fill" || name === "stroke") && (value === "none" || value === "currentColor")) continue;
        else if (!attributes.has(name)) element.removeAttribute(name);
    }
    for (const child of Array.from(element.childNodes)) {
        if (child.nodeType === 3) continue;
        if (child.nodeType === 1 && tags.has(child.nodeName)) clean(child as XmlElement, prefix);
        else element.removeChild(child);
    }
}

export async function engrave(source: string, prefix: string, highlights: string[] = [], timings: Timing[] = []) {
    const toolkit = new VerovioToolkit(await (wasm ??= createModule()));
    try {
        toolkit.setOptions({
            inputFrom: "auto",
            header: "none",
            footer: "none",
            pageWidth: 1500,
            scale: 48,
            adjustPageHeight: true,
            adjustPageWidth: true,
            svgHtml5: true,
            svgFormatRaw: true,
            svgViewBox: true,
            svgRemoveXlink: true,
            xmlIdChecksum: true,
        });
        if (!toolkit.loadData(source) || toolkit.getPageCount() !== 1)
            throw new Error("Expected one page of MEI or MusicXML notation. Check the file or split the excerpt.");
        const svg = new DOMParser().parseFromString(toolkit.renderToSVG(1), "image/svg+xml").documentElement;
        if (svg?.tagName !== "svg") throw new Error("Verovio could not engrave this score.");
        clean(svg, prefix);
        const width = Number(svg.getAttribute("viewBox")?.split(" ")[2]);
        svg.setAttribute("width", String(width));
        // Keep staff lines legible in a narrow editor or on a phone.
        svg.setAttribute("style", `min-width:${Math.round(width * 0.7)}px`);
        const measures: string[] = [];
        const elements = new Map<string, XmlElement>();
        for (const group of Array.from(svg.getElementsByTagName("g"))) {
            const id = group.getAttribute("data-id");
            if (id && group.getAttribute("data-class") === "measure") measures.push(toolkit.getElementAttr(id).n ?? "");
            if (id) elements.set(id, group);
        }
        for (const id of highlights) {
            const note = elements.get(id);
            if (note?.getAttribute("data-class") === "note") note.setAttribute("data-highlight", "");
        }
        if (timings.length) {
            let measure = 0;
            for (const event of toolkit.renderToTimemap({ includeMeasures: true })) {
                const seconds = secondsAt(event.qstamp ?? event.qfrac[0] / event.qfrac[1], timings);
                if (seconds === undefined) break;
                const time = String(Math.round(seconds * 1000) / 1000);
                if (event.measureOn) {
                    const group = elements.get(event.measureOn);
                    if (group) {
                        group.setAttribute("data-time", time);
                        measure++;
                        const number = toolkit.getElementAttr(event.measureOn).n || `${measure} of this excerpt`;
                        group.setAttribute("aria-label", "Seek to measure " + number);
                    }
                }
                for (const id of event.on ?? []) elements.get(id)?.setAttribute("data-time", time);
            }
        }
        return { svg: new XMLSerializer().serializeToString(svg), measures };
    } finally {
        toolkit.destroy();
    }
}
