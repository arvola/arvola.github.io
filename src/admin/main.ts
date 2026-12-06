import CMS from "@sveltia/cms";
import { figureComponent } from "./components/figure.ts";
import { galleryComponent } from "./components/gallery.ts";
import { buildCmsConfig } from "./config.ts";

CMS.registerEditorComponent(figureComponent);
CMS.registerEditorComponent(galleryComponent);
await CMS.init({ config: buildCmsConfig() });
