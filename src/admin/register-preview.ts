import CMS, { type CustomPreviewTemplate } from "@sveltia/cms";
import themeStyles from "../styles/theme.css?inline";

// Sveltia scopes styles by collection and file, but keys the template by just one name.
export function registerPreview(
    scope: { collection: string; file?: string },
    styles: string[],
    template: CustomPreviewTemplate,
) {
    CMS.registerPreviewStyle([themeStyles, ...styles].join("\n"), { raw: true, ...scope });
    CMS.registerPreviewTemplate(scope.file ?? scope.collection, template);
}
