import { React, renderRichText } from "@sveltia/cms";
import { library } from "../lib/piano/references/library.ts";
import { callout, formatNotes, type ReferenceScope, type ReferenceContent } from "../lib/piano/references/format.ts";

const { createElement: h } = React;

type OnMentions = (ids: string) => void;
interface Props {
    onMentions?: OnMentions;
    anchorPrefix: ReferenceScope;
}

export function ReferencePreview({ onMentions, anchorPrefix }: Props) {
    const ref = React.useRef(null);
    React.useEffect(() => {
        if (ref.current) return watchReferences(ref.current, anchorPrefix, onMentions);
    }, [onMentions, anchorPrefix]);
    return h("div", { ref, className: "reference-preview" });
}

// Sveltia mounts fields asynchronously and can replace individual components.
export function watchReferences(output: HTMLElement, anchorPrefix: ReferenceScope, onMentions?: OnMentions) {
    const body = output.parentElement;
    if (!body) return;
    let lastPayloads = "";
    const previews: (() => void)[] = [];
    const clear = () => previews.splice(0).forEach((destroy) => destroy());
    const update = () => {
        observer.disconnect();
        if (onMentions) {
            const mentions = body.querySelectorAll<HTMLElement>("[data-composition-id]");
            onMentions(Array.from(mentions, (element) => element.dataset.compositionId).join(" "));
        }
        const markers = Array.from(body.querySelectorAll<HTMLElement>("[data-piano-reference]")).filter(
            (element) => !output.contains(element),
        );
        markers.forEach((element, index) => {
            const html = callout(index + 1, anchorPrefix);
            if (element.innerHTML !== html) element.innerHTML = html;
        });
        const payloads = markers.map((element) => element.dataset.pianoReference!);
        const key = payloads.join("|");
        if (key !== lastPayloads) {
            lastPayloads = key;
            clear();
            try {
                // Only insert the static scaffolding. Sveltia renders and sanitizes the content.
                const parts: ReferenceContent[] = [];
                output.innerHTML = formatNotes(
                    payloads,
                    library,
                    (part) => {
                        parts.push(part);
                        return '<div class="reference-content"></div>';
                    },
                    anchorPrefix,
                );
                output.querySelectorAll(".reference-content").forEach((placeholder, index) => {
                    const { format, value } = parts[index];
                    // renderRichText checks instanceof HTMLElement in the CMS window, not the preview iframe.
                    const target = document.createElement("div");
                    target.className = "reference-content";
                    placeholder.replaceWith(target);
                    previews.push(renderRichText(target, value, { fieldConfig: { format, editor_components: [] } }));
                });
            } catch (error) {
                clear();
                output.textContent = `⚠ ${error instanceof Error ? error.message : error}`;
            }
        }
        observer.observe(body, {
            childList: true,
            subtree: true,
            attributeFilter: ["data-piano-reference", "data-composition-id"],
        });
    };
    const observer = new MutationObserver((changes) => {
        // Ignore asynchronous renders inside the generated notes and bibliography.
        if (changes.some((change) => !output.contains(change.target))) update();
    });
    update();
    return () => {
        observer.disconnect();
        clear();
    };
}
