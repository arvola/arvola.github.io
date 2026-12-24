# Follow-up review

## Content and deployment

- [x] Validate live bookmarks and repertoire against their schemas. Use fixtures for counts, titles and icon behavior. Optional icons can be cleared.
- [x] Check calendar dates, including unquoted YAML values that Astro would otherwise roll into the next month.
- [x] Share the complete bookmark pattern between the CMS and the build. The build also checks external URLs with the platform URL parser.
- [x] Reject dot segments and conflicts between generated directories, page files and feeds in aliases and published post slugs.

## Piano and CMS

- [x] Check citations in Sveltia's local repository editor in Chrome. Editing a locator, reordering three works and removing a citation updated the numbering and shared bibliography. No remote sign-in or save was tested.
- [x] Cancel pending list navigation for newer requests, including visible fields, or when leaving the editor. Both scenarios passed in Chrome.
- [x] Remove the unused `PUBLIC_CMS_AUTH_URL` workflow variable. [CMS configuration](src/admin/config.ts) owns the backend URL.

## Header

Code review of the hand-maintained graphics at `407edfa`. Visual comparison of the twelve time and weather combinations remains open.

- [x] The selected canvas context is restored in `finally`. The extra layers, image transformations and positioning shortcuts were removed. The Milky Way generator remains available.
- [x] The lightening formula moves lightness toward white. Rain opacity now uses the active threshold for the brighter drops.
- [x] Preserve the existing noise pattern. The missing `i` is intentional. Reusing a character and decrementing twice affect the artwork.
- [ ] In [the redraw callback](src/header/header.ts), recheck the active scene inside the animation frame. The captured scene can become stale between scheduling and drawing. Review the remaining redraw logging.
- [ ] Handle image errors in [the image cache](src/img.ts). The promise currently settles only on load.
- [ ] Capture a baseline before further artwork changes and compare rain across day, evening and night.
