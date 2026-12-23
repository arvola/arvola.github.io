import { React, type CustomPreviewTemplateProps } from "@sveltia/cms";
import { ICONS } from "../lib/icons.ts";
import type { Composition } from "../lib/piano/repertoire.ts";

const { createElement: h } = React;

export function repertoirePreview({ entry, widgetFor }: CustomPreviewTemplateProps) {
    const works: Partial<Composition>[] = entry.getIn(["data", "works"])?.toJS() ?? [];

    return h(
        "main",
        { className: "blog blog-main repertoire-preview", "data-blog": "piano" },
        h(
            "div",
            { className: "blog-listing repertoire" },
            h("h1", null, "Chopin repertoire"),
            works.length === 0 && h("p", { className: "blog-empty" }, "No compositions yet."),
            h(
                "ul",
                { className: "works", role: "list", "data-key-path": "works" },
                works.map((work, index) => {
                    const path = `works.${index}`;
                    const tags = [...new Set(work.tags?.map((tag) => tag.trim()).filter(Boolean))];
                    const catalogue = work.catalogue?.trim();
                    const status = work.status ?? "listed";
                    const progress = status === "working" || status === "learned";
                    return h(
                        "li",
                        { key: index, "data-status": status, "data-key-path": path },
                        h(
                            "div",
                            { className: "piece" },
                            h(
                                "h2",
                                { "data-key-path": `${path}.title`, tabIndex: 0 },
                                work.title?.trim() || "Untitled composition",
                            ),
                            catalogue &&
                                h("span", { className: "number", "data-key-path": `${path}.catalogue` }, catalogue),
                        ),
                        (tags.length > 0 || progress) &&
                            h(
                                "div",
                                { className: "details" },
                                tags.length > 0 &&
                                    h(
                                        "ul",
                                        {
                                            className: "tags",
                                            role: "list",
                                            "aria-label": "Tags",
                                            "data-key-path": `${path}.tags`,
                                        },
                                        tags.map((tag) => h("li", { key: tag }, tag)),
                                    ),
                                progress &&
                                    h(
                                        "span",
                                        { className: "progress", "data-key-path": `${path}.status` },
                                        h("svg", {
                                            "aria-hidden": true,
                                            width: 16,
                                            height: 16,
                                            viewBox: "0 0 24 24",
                                            dangerouslySetInnerHTML: {
                                                __html: ICONS[status === "working" ? "progress-50-line" : "check-line"],
                                            },
                                        }),
                                        status === "working" ? "Working on" : "Learned",
                                    ),
                            ),
                        work.notes?.trim() && h("div", { className: "notes" }, widgetFor(`${path}.notes`)),
                    );
                }),
            ),
        ),
    );
}
