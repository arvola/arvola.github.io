# Checking a Sveltia upgrade

Run `npm test` and `npm run build` after updating the dependency and lockfile. [The CMS tests](../../../tests/cms.test.ts) check the fields and registration calls with a mock. Use `npm run dev` and open `/admin/` to check the real editor. Use unsaved edits and discard them when finished.

[The admin page](../../pages/admin/index.astro) installs the editor listeners before importing the CMS. Keep that order so the list handler sees messages first. The sign-in observer covers later form replacements and the explicit refresh after startup handles a form already on screen.

## Before signing in

- [ ] Reload with a slow connection. GitHub should appear first, including in Tab order. Expand and collapse **Alternative sign-in methods**. Return from setup and check for duplicate buttons. Check again after signing out. [The observer](editor.ts) and [styles](editor.css) rely on the additions form and its sibling buttons.

## Signed in

- [ ] Right-click a text field and check that the browser menu opens. Drag the divider and swap panes. Check that the swap button and drag target leave the scrollbar accessible. See [editor.ts](editor.ts) and [editor.css](editor.css).
- [ ] In **Links**, click a link name deep inside a collapsed category in the preview. In **Repertoire**, click a distant title. Both should scroll to and expand the right item. Repeat and click a visible field immediately, then try leaving the editor during a reveal. Only the latest request in the active editor should take effect. [List navigation](list-reveal.ts) relies on `highlight-editor-field`, the locale, key paths, lazy placeholders and header buttons. Scroll back through visited works and open row menus to check that the [offscreen rendering rules](editor.css) preserve the scroll position.
- [ ] In a post, open a figure and a gallery. Both alt text fields should start at two lines and grow with their contents. [The selectors](editor.css) target the textarea and its measuring clone. Switch gallery thumbnails by click and Enter. [The preview handler](preview.ts) should keep focus in the preview.
- [ ] In a piano post, insert a citation. The empty source picker should open for search. Reopen a populated citation and check that the picker stays closed. After closing the dialog, type a character to verify the caret is just after the citation.
- [ ] Insert the same explainer twice in different paragraphs. After inserting or editing the second occurrence, type a character and check that it appears immediately after that marker. [Caret restoration](inline-focus.ts) matches each citation or explainer dialog to its own placeholder in the Lexical editor.
- [ ] Add an inline composition and a formatted note. Check the composition list and note formatting. Cite the same source in two different repertoire works, then edit, reorder and delete the citations. Check numbering, a single bibliography entry and removal of the empty bibliography. [The reference preview](../piano/reference-preview.ts) watches asynchronously mounted markers. [The iframe helper](preview.ts) creates rich text targets in the CMS window for Sveltia’s element check.

If an upgrade appears to fix a problem, disable the corresponding workaround locally and repeat its check before removing it.
