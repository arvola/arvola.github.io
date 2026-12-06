import CMS from "@sveltia/cms";
import galleryStyles from "../styles/gallery.css?raw";
import { figureComponent } from "./components/figure.ts";
import { galleryComponent } from "./components/gallery.ts";
import { buildCmsConfig } from "./config.ts";

CMS.registerEditorComponent(figureComponent);
CMS.registerEditorComponent(galleryComponent);
CMS.registerPreviewStyle(galleryStyles, { raw: true });
await CMS.init({ config: buildCmsConfig() });
