import CMS from "@sveltia/cms";
import { BLOGS } from "../blogs.ts";
import themeStyles from "../styles/theme.css?inline";
import blogStyles from "../styles/blog.css?inline";
import galleryStyles from "../styles/gallery.css?inline";
import previewStyles from "./blog-preview.css?inline";
import { blogPreview } from "./blog-preview.ts";
import linksPreviewStyles from "./links-preview.css?inline";
import { linksPreview } from "./links-preview.ts";
import { figureComponent } from "./components/figure.ts";
import { galleryComponent } from "./components/gallery.ts";
import { buildCmsConfig } from "./config.ts";

CMS.registerEditorComponent(figureComponent);
CMS.registerEditorComponent(galleryComponent);
for (const blog of BLOGS) {
    CMS.registerPreviewStyle([themeStyles, blogStyles, galleryStyles, previewStyles].join("\n"), {
        raw: true,
        collection: blog.id,
    });
    CMS.registerPreviewTemplate(blog.id, blogPreview);
}
CMS.registerPreviewStyle([themeStyles, linksPreviewStyles].join("\n"), {
    raw: true,
    collection: "data",
    file: "links",
});
CMS.registerPreviewTemplate("links", linksPreview);
await CMS.init({ config: buildCmsConfig() });
