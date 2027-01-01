import { React, type CustomFieldControlProps } from "@sveltia/cms";
import type { Notation } from "../../lib/piano/excerpts/model.ts";
import { readScore, warning } from "./excerpt.ts";
import "../../styles/excerpt.css";

let instance = 0;

// Keep the file and selected note IDs together so replacing the score clears the selection.
export function NotationControl({ value, getAsset, pickFile, onChange, forID }: CustomFieldControlProps) {
    const h = React.createElement;
    const { file, highlights = [] }: Partial<Notation> = value ?? {};
    const ref = React.useRef(null);
    const [error, setError] = React.useState("");
    const [svg, setSvg] = React.useState("");
    const asset = file && getAsset ? getAsset(file) : undefined;
    React.useEffect(() => {
        setSvg("");
        setError("");
        if (!file) return;
        let current = true;
        async function draw() {
            const { engrave } = await import("../../lib/piano/excerpts/engrave.ts");
            const result = await engrave(await readScore(asset), `editor-${++instance}-`);
            if (current) setSvg(result.svg);
        }
        void draw().catch((reason) => {
            if (current) setError(warning(reason));
        });
        return () => {
            current = false;
        };
    }, [file, asset?.url]);

    React.useEffect(() => {
        const target: HTMLElement | null = ref.current;
        if (!target || !file) return;
        for (const [i, note] of target.querySelectorAll<SVGGElement>(".note[data-id]").entries()) {
            const id = note.dataset.id!;
            const selected = highlights.includes(id);
            note.toggleAttribute("data-highlight", selected);
            note.setAttribute("tabindex", "0");
            note.setAttribute("role", "button");
            note.setAttribute("aria-label", "Highlight note " + (i + 1));
            note.setAttribute("aria-pressed", String(selected));
            const toggle = () =>
                onChange({
                    file,
                    highlights: selected ? highlights.filter((item) => item !== id) : [...highlights, id],
                });
            note.onclick = toggle;
            note.onkeydown = (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.stopPropagation();
                    toggle();
                }
            };
        }
    }, [svg, value, onChange]);

    async function choose() {
        try {
            const picked = await pickFile({ accept: ".mei,.musicxml,.xml", allowURL: false });
            if (picked && !Array.isArray(picked)) onChange({ file: picked.value, highlights: [] });
        } catch (reason) {
            setError(warning(reason));
        }
    }

    return h(
        "div",
        { className: "notation-editor" },
        h("button", { type: "button", id: forID, onClick: choose }, file ? "Replace score" : "Choose MEI or MusicXML"),
        file && h("span", null, asset?.fileObj?.name || asset?.path || file),
        error && h("div", { role: "alert" }, error),
        svg && h("div", { className: "excerpt-score", ref, dangerouslySetInnerHTML: { __html: svg } }),
        svg && h("small", null, "Select notes to highlight them. "),
        highlights.length > 0 &&
            h("button", { type: "button", onClick: () => onChange({ file, highlights: [] }) }, "Clear highlights"),
    );
}
