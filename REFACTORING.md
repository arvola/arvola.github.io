# Refactoring progress

## Completed

1. **Conventions and tooling.** Prettier formats the code. ESLint checks TypeScript and Astro files and enforces the boundary between shared modules and UI code. The Pages workflow runs both checks.
2. **Content.** Shared CMS field handling, validation errors and photo serialization live in `src/lib`. File loaders and data parsers can be tested separately.
3. **Blog presentation.** The blog registry supplies navigation and page availability. Shared Astro components render document metadata, icons, post dates, keywords and composition links.
4. **Piano and references.** The CMS and publisher share the v1 marker format, composition display rules and reference formatting. Article and repertoire previews share one observer. Tests cover the editor-to-HTML path, including mixed markers and literal code examples.
5. **CMS.** Home, blogs and piano own their collection fields and previews. Shared registration pairs each preview with its styles. [Sveltia workarounds and upgrade checks](src/admin/workarounds/README.md) live together.
6. **Header.** The hand-maintained graphics now use two canvas layers, restore the selected drawing context and request redraws after image loads. [Review notes](TODO.md#header) track remaining image and artwork checks.
7. **Follow-up.** Bookmark and repertoire tests use fixtures for editorial examples. Publication checks validate calendar dates, URLs, icons and route conflicts. CMS navigation cancels stale requests. [Verification notes](TODO.md) cover the editor and deployment.

## Verification

Compare a production build with the previous build for page paths, aliases, feed contents, readable text, image descriptions, internal destinations and fragment IDs. Optimized asset filenames can change when the image service moves. Exercise the CMS previews in a signed-in session when changing editor behavior.
