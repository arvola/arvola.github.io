import CMS from "@sveltia/cms";
import { buildCmsConfig } from "./config.ts";

await CMS.init({ config: buildCmsConfig() });