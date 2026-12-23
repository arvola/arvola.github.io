import CMS, { type CustomPreviewTemplateProps } from "@sveltia/cms";
import { BLOGS } from "../lib/blogs/registry.ts";
import themeStyles from "../styles/theme.css?inline";
import blogStyles from "../styles/blog.css?inline";
import galleryStyles from "../styles/gallery.css?inline";
import previewStyles from "./blog-preview.css?inline";
import { blogPreview } from "./blog-preview.ts";
import linksPreviewStyles from "./links-preview.css?inline";
import { linksPreview } from "./links-preview.ts";
import repertoireStyles from "../styles/repertoire.css?inline";
import repertoirePreviewStyles from "./repertoire-preview.css?inline";
import { repertoirePreview } from "./repertoire-preview.ts";
import { figureComponent } from "./components/figure.ts";
import { galleryComponent } from "./components/gallery.ts";
import { citationComponent, noteComponent } from "./components/references.ts";
import { compositionComponent } from "./components/composition.ts";
import { buildCmsConfig } from "./config.ts";
import { trackCitationDialog } from "./citation-focus.ts";
import { revealListItemField } from "./list-reveal.ts";

document.addEventListener("focusin", trackCitationDialog);
// Registered before Sveltia's own listener, which it adds once the editor mounts
window.addEventListener("message", revealListItemField);
CMS.registerEditorComponent(figureComponent);
CMS.registerEditorComponent(galleryComponent);
CMS.registerEditorComponent(citationComponent);
CMS.registerEditorComponent(noteComponent);
CMS.registerEditorComponent(compositionComponent);
for (const blog of BLOGS) {
    CMS.registerPreviewStyle([themeStyles, blogStyles, galleryStyles, previewStyles].join("\n"), {
        raw: true,
        collection: blog.id,
    });
    CMS.registerPreviewTemplate(blog.id, (props: CustomPreviewTemplateProps) => blogPreview(props, blog.id));
}
CMS.registerPreviewStyle([themeStyles, linksPreviewStyles].join("\n"), {
    raw: true,
    collection: "data",
    file: "links",
});
CMS.registerPreviewTemplate("links", linksPreview);
CMS.registerPreviewStyle(
    [themeStyles, blogStyles, repertoireStyles, previewStyles, repertoirePreviewStyles].join("\n"),
    {
        raw: true,
        collection: "piano-settings",
        file: "repertoire",
    },
);
CMS.registerPreviewTemplate("repertoire", repertoirePreview);
await CMS.init({ config: buildCmsConfig() });
