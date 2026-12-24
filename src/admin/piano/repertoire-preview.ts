import { React, type CustomPreviewTemplateProps } from "@sveltia/cms";
import { ReferencePreview } from "./reference-preview.ts";
import { presentComposition } from "../../lib/piano/presentation.ts";
import { ICONS } from "../../lib/icons.ts";
import type { Composition } from "../../lib/piano/repertoire.ts";
import { registerPreview } from "../register-preview.ts";
import blogStyles from "../../styles/blog.css?inline";
import repertoireStyles from "../../styles/repertoire.css?inline";
import blogPreviewStyles from "../blogs/preview.css?inline";
import { pianoSettings, repertoireFile } from "./collection.ts";
import previewStyles from "./repertoire-preview.css?inline";

const { createElement: h } = React;

function repertoirePreview({ entry, widgetFor }: CustomPreviewTemplateProps) {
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
                    const { title, catalogue, tags, badge, status } = presentComposition(work);
                    return h(
                        "li",
                        { key: index, "data-status": status, "data-key-path": path },
                        h(
                            "div",
                            { className: "piece" },
                            h("h2", { "data-key-path": `${path}.title`, tabIndex: 0 }, title),
                            catalogue &&
                                h("span", { className: "number", "data-key-path": `${path}.catalogue` }, catalogue),
                        ),
                        (tags.length > 0 || badge) &&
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
                                badge &&
                                    h(
                                        "span",
                                        { className: "progress", "data-key-path": `${path}.status` },
                                        h("svg", {
                                            "aria-hidden": true,
                                            width: 16,
                                            height: 16,
                                            viewBox: "0 0 24 24",
                                            dangerouslySetInnerHTML: {
                                                __html: ICONS[badge.icon],
                                            },
                                        }),
                                        badge.label,
                                    ),
                            ),
                        work.notes?.trim() && h("div", { className: "notes" }, widgetFor(`${path}.notes`)),
                    );
                }),
            ),
            h(ReferencePreview, { anchorPrefix: "repertoire" }),
        ),
    );
}

export function registerRepertoirePreview() {
    registerPreview(
        { collection: pianoSettings.name, file: repertoireFile.name },
        [blogStyles, repertoireStyles, blogPreviewStyles, previewStyles],
        repertoirePreview,
    );
}
