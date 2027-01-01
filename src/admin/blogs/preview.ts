import { React, type CustomPreviewTemplateProps } from "@sveltia/cms";
import { formatPostDate } from "../../lib/blogs/post-date.ts";
import { ReferencePreview } from "../piano/reference-preview.ts";
import { repertoire } from "../../lib/piano/catalogue.ts";
import { compositionIds, compositionName } from "../../lib/piano/presentation.ts";
import { registerPreview } from "../register-preview.ts";
import blogStyles from "../../styles/blog.css?inline";
import galleryStyles from "../../styles/gallery.css?inline";
import excerptStyles from "../../styles/excerpt.css?inline";
import previewStyles from "./preview.css?inline";

const { createElement: h } = React;

function blogPreview({ entry, widgetFor }: CustomPreviewTemplateProps, blogId: string) {
    const title = entry.getIn(["data", "title"]);
    const dateValue = entry.getIn(["data", "date"]);
    const date = typeof dateValue === "string" ? new Date(dateValue) : undefined;
    const tags = entry.getIn(["data", "tags"]);
    const [mentions, setMentions] = React.useState("");
    const selected: string[] = entry.getIn(["data", "compositions"])?.toArray() ?? [];
    const compositions = compositionIds(selected, mentions.split(" ").filter(Boolean));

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
                blogId === "piano" && h(ReferencePreview, { onMentions: setMentions, anchorPrefix: "piano" }),
            ),
        ),
    );
}

export function registerBlogPreview(blogId: string) {
    registerPreview(
        { collection: blogId },
        [blogStyles, galleryStyles, ...(blogId === "piano" ? [excerptStyles] : []), previewStyles],
        (props: CustomPreviewTemplateProps) => blogPreview(props, blogId),
    );
}
