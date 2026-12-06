import { React, type CustomPreviewTemplateProps } from "@sveltia/cms";
import { formatPostDate } from "../lib/post-date.ts";

const { createElement: h } = React;

export function blogPreview({ entry, widgetFor }: CustomPreviewTemplateProps) {
    const title = entry.getIn(["data", "title"]);
    const dateValue = entry.getIn(["data", "date"]);
    const date = typeof dateValue === "string" ? new Date(dateValue) : undefined;
    const tags = entry.getIn(["data", "tags"]);

    return h("main", { className: "blog blog-main" },
        h("article", null,
            h("header", { className: "post-header" },
                h("h1", { "data-key-path": "title" }, typeof title === "string" ? title : ""),
                date && Number.isFinite(date.valueOf()) &&
                    h("time", { className: "post-meta", dateTime: date.toISOString(), "data-key-path": "date" },
                        formatPostDate(date),
                    ),
                tags?.size > 0 &&
                    h("ul", { className: "post-tags", role: "list", "aria-label": "Keywords", "data-key-path": "tags" },
                        tags.map((tag: string, index: number) => h("li", { key: index }, tag)).toArray(),
                    ),
            ),
            h("div", { className: "post-body" }, widgetFor("body")),
        ),
    );
}
