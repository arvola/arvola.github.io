import { React, type CustomPreviewTemplateProps } from "@sveltia/cms";
import { formatPostDate } from "../lib/post-date.ts";

const { createElement: h } = React;

export function blogPreview({ entry, widgetFor }: CustomPreviewTemplateProps, blogId: string) {
    const title = entry.getIn(["data", "title"]);
    const dateValue = entry.getIn(["data", "date"]);
    const date = typeof dateValue === "string" ? new Date(dateValue) : undefined;
    const tags = entry.getIn(["data", "tags"]);
    const compositions = entry.getIn(["data", "compositions"]);

    return h("main", { className: "blog blog-main", "data-blog": blogId },
        h("article", null,
            h("header", { className: "post-header" },
                h("h1", { "data-key-path": "title" }, typeof title === "string" ? title : ""),
                date && Number.isFinite(date.valueOf()) &&
                    h("time", { className: "post-meta", dateTime: date.toISOString(), "data-key-path": "date" },
                        formatPostDate(date),
                    ),
                blogId === "piano" && compositions?.size > 0 &&
                    h("ul", { className: "post-tags", role: "list", "aria-label": "Compositions", "data-key-path": "compositions" },
                        compositions.map((name: string, index: number) => h("li", { key: index }, name)).toArray(),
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
