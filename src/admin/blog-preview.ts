import { React, renderRichText, type CustomPreviewTemplateProps } from "@sveltia/cms";
import { formatPostDate } from "../lib/blogs/post-date.ts";
import { library } from "../references/library.ts";
import { repertoire } from "../lib/piano/catalogue.ts";
import { compositionName } from "../lib/piano/repertoire.ts";
import { callout, formatNotes, type ReferenceContent } from "../references/format.ts";

const { createElement: h } = React;

// Sveltia mounts the body asynchronously and can replace individual components.
function ReferencePreview({ onMentions }: { onMentions: (ids: string) => void }) {
    const ref = React.useRef(null);
    React.useEffect(() => {
        const output = ref.current as HTMLElement | null;
        const body = output?.parentElement;
        if (!output || !body) return;
        let lastPayloads = "";
        const previews: (() => void)[] = [];
        const clear = () => previews.splice(0).forEach((destroy) => destroy());
        const update = () => {
            observer.disconnect();
            const mentions = body.querySelectorAll<HTMLElement>("[data-composition-id]");
            onMentions(Array.from(mentions, (element) => element.dataset.compositionId).join(" "));
            const markers = Array.from(body.querySelectorAll<HTMLElement>("[data-piano-reference]")).filter(
                (element) => !output.contains(element),
            );
            markers.forEach((element, index) => {
                element.innerHTML = callout(index + 1);
            });
            const payloads = markers.map((element) => element.dataset.pianoReference!);
            const key = payloads.join("|");
            if (key !== lastPayloads) {
                lastPayloads = key;
                clear();
                try {
                    // Only insert the static scaffolding. Sveltia renders and sanitizes the content.
                    const parts: ReferenceContent[] = [];
                    output.innerHTML = formatNotes(payloads, library, (part) => {
                        parts.push(part);
                        return '<div class="reference-content"></div>';
                    });
                    output.querySelectorAll(".reference-content").forEach((placeholder, index) => {
                        const { format, value } = parts[index];
                        // renderRichText checks instanceof HTMLElement in the CMS window, not the preview iframe.
                        const target = document.createElement("div");
                        target.className = "reference-content";
                        placeholder.replaceWith(target);
                        previews.push(
                            renderRichText(target, value, { fieldConfig: { format, editor_components: [] } }),
                        );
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
        const observer = new MutationObserver(update);
        update();
        return () => {
            observer.disconnect();
            clear();
        };
    }, [onMentions]);
    return h("div", { ref, className: "reference-preview" });
}

export function blogPreview({ entry, widgetFor }: CustomPreviewTemplateProps, blogId: string) {
    const title = entry.getIn(["data", "title"]);
    const dateValue = entry.getIn(["data", "date"]);
    const date = typeof dateValue === "string" ? new Date(dateValue) : undefined;
    const tags = entry.getIn(["data", "tags"]);
    const [mentions, setMentions] = React.useState("");
    const selected: string[] = entry.getIn(["data", "compositions"])?.toArray() ?? [];
    const compositions = [...new Set([...selected, ...mentions.split(" ").filter(Boolean)])];

    return h(
        "main",
        { className: "blog blog-main", "data-blog": blogId },
        h(
            "article",
            null,
            h(
                "header",
                { className: "post-header" },
                h("h1", { "data-key-path": "title" }, typeof title === "string" ? title : ""),
                date &&
                    Number.isFinite(date.valueOf()) &&
                    h(
                        "time",
                        { className: "post-meta", dateTime: date.toISOString(), "data-key-path": "date" },
                        formatPostDate(date),
                    ),
                blogId === "piano" &&
                    compositions.length > 0 &&
                    h(
                        "ul",
                        {
                            className: "post-tags",
                            role: "list",
                            "aria-label": "Compositions",
                            "data-key-path": "compositions",
                        },
                        compositions.map((id: string) => {
                            const work = repertoire.get(id);
                            return h("li", { key: id }, work ? compositionName(work) : id);
                        }),
                    ),
                tags?.size > 0 &&
                    h(
                        "ul",
                        { className: "post-tags", role: "list", "aria-label": "Keywords", "data-key-path": "tags" },
                        tags.map((tag: string, index: number) => h("li", { key: index }, tag)).toArray(),
                    ),
            ),
            h(
                "div",
                { className: "post-body" },
                widgetFor("body"),
                blogId === "piano" && h(ReferencePreview, { onMentions: setMentions }),
            ),
        ),
    );
}
