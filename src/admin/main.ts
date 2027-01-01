import CMS from "@sveltia/cms";
import { BLOGS } from "../lib/blogs/registry.ts";
import { postComponents } from "./blogs/collection.ts";
import { registerBlogPreview } from "./blogs/preview.ts";
import { buildCmsConfig } from "./config.ts";
import { registerLinksPreview } from "./home/preview.ts";
import { registerRepertoirePreview } from "./piano/repertoire-preview.ts";
import { NotationControl } from "./piano/notation.ts";

CMS.registerFieldType("notation", NotationControl);
for (const component of postComponents) CMS.registerEditorComponent(component);
for (const blog of BLOGS) registerBlogPreview(blog.id);
registerLinksPreview();
registerRepertoirePreview();

await CMS.init({ config: buildCmsConfig() });
