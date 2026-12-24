import { React, type CustomPreviewTemplateProps } from "@sveltia/cms";
import { bookmarkColor, bookmarkIcon, categoryIcon } from "../../lib/icons.ts";
import type { Category, Link } from "../../lib/home/links.ts";
import { registerPreview } from "../register-preview.ts";
import { homeCollection, linksFile } from "./collection.ts";
import previewStyles from "./preview.css?inline";

const { createElement: h } = React;

type PreviewCategory = Partial<Omit<Category, "links">> & { links?: Partial<Link>[] };

function linksPreview({ entry }: CustomPreviewTemplateProps) {
    const categories: PreviewCategory[] = entry.getIn(["data", "categories"])?.toJS() ?? [];

    return h(
        "main",
        { className: "links-preview", "data-key-path": "categories" },
        categories.map((category, index) => {
            const path = `categories.${index}`;
            const icon = categoryIcon(category.icon);

            return h(
                "section",
                { className: "links-preview-category", key: index },
                h(
                    "h2",
                    { "data-key-path": `${path}.title`, tabIndex: 0 },
                    icon &&
                        h("span", {
                            className: "links-preview-icon",
                            "aria-hidden": true,
                            "data-key-path": `${path}.icon`,
                            dangerouslySetInnerHTML: { __html: icon },
                        }),
                    category.title || "Untitled category",
                ),
                h(
                    "ul",
                    { "data-key-path": `${path}.links`, role: "list" },
                    category.links?.map((link, linkIndex) => {
                        const linkPath = `${path}.links.${linkIndex}`;

                        return h(
                            "li",
                            { key: linkIndex },
                            h("span", {
                                className: "links-preview-icon",
                                style: { color: `var(--icon-${bookmarkColor(link.iconColor)})` },
                                "aria-hidden": true,
                                "data-key-path": `${linkPath}.icon`,
                                dangerouslySetInnerHTML: { __html: bookmarkIcon(link.icon) ?? "" },
                            }),
                            h(
                                "span",
                                null,
                                h(
                                    "strong",
                                    { "data-key-path": `${linkPath}.name`, tabIndex: 0 },
                                    link.name || "Untitled link",
                                ),
                                link.subtitle &&
                                    h(
                                        "span",
                                        {
                                            className: "links-preview-description",
                                            "data-key-path": `${linkPath}.subtitle`,
                                        },
                                        link.subtitle,
                                    ),
                            ),
                        );
                    }),
                ),
            );
        }),
    );
}

export function registerLinksPreview() {
    registerPreview({ collection: homeCollection.name, file: linksFile.name }, [previewStyles], linksPreview);
}
