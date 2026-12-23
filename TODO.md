# Deferred work

These notes track the smaller issues from the review. The shared icon component fixed the missing piano ornaments, and the home blog directory now has its own CSS class.

## Content and deployment

- [ ] Replace assertions about exact counts and mandatory icons in `tests/links.test.ts` with fixture tests and schema checks. A valid bookmark edit can currently block deployment. Review the repertoire tests for similar dependencies on live content.
- [ ] Validate actual calendar dates before coercion. Cover nulls, booleans and impossible dates such as 2026-02-31, as well as valid dates from Astro.
- [ ] Validate complete external bookmark URLs and keep the CMS pattern aligned with the build.
- [ ] Handle dot segments and conflicts with feed files in blog alias and slug validation. Include file versus directory conflicts in the tests.

## Piano and CMS

- [ ] Confirm citation editing across multiple works in a signed-in Sveltia session. The shared preview passed an isolated Chrome iframe check for numbering, bibliography updates and removal.
- [ ] Cancel pending list navigation when a newer request arrives, even if its field is visible. Avoid replay after leaving the editor.
- [ ] Reconcile the workflow's unused `PUBLIC_CMS_AUTH_URL` with the CMS backend configuration.

## Header

- [ ] Balance canvas saves and restores on the selected layer, including exceptional exits.
- [ ] Prevent stale image loads from drawing over a newer scene. Handle missing images without leaving the render pending.
- [ ] Check rain opacity against the active threshold. Compare the result with existing illustrations.
- [ ] Review the repeated character and double decrement in the noise seed loop and the missing letter in the alphabet. Preserve an artwork baseline first.
- [ ] Check the lightening formula for positive inputs.
- [ ] Review unused canvas layers, transformations, keyboard shortcuts and console logging. Keep the Milky Way generator available.
