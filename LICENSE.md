Copyright (c) 2024 Mikael Arvola

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Third-Party Assets

The MIT License above applies to all original code, content, and graphics in
this repository, and excludes the following third-party assets:

* **MingCute Icons** (`src/lib/icons.ts`):
  SVG icon data adapted from [MingCute Design](https://www.mingcute.com/),
  licensed under the [Apache License 2.0](./LICENSES/APACHE-2.0.txt).
* **Citation Style & Locale** (`src/lib/piano/references/chicago.csl`,
  `src/lib/piano/references/en-US.xml`):
  Unmodified copies from the [Citation Style Language](https://citationstyles.org/)
  project ([styles](https://github.com/citation-style-language/styles),
  [locales](https://github.com/citation-style-language/locales)), licensed
  under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

### Runtime/Build Notice

* **Verovio**: The [JavaScript toolkit](https://github.com/rism-digital/verovio)
  engraves musical excerpts at build time and in the editor preview.
  It is distributed under the [GNU LGPL 3.0](https://www.gnu.org/licenses/lgpl-3.0.html).
* **@xmldom/xmldom**: Used to process the engraved SVG under the
  [MIT license](./LICENSES/xmldom.txt).
* **citeproc-js**: Copyright © Frank Bennett. Used unmodified for citation
  formatting (build-time and Sveltia CMS preview) under the
  [Common Public Attribution License 1.0 (CPAL-1.0)](./LICENSES/CPAL-1.0.txt)
  (source: [github.com/Juris-M/citeproc-js](https://github.com/Juris-M/citeproc-js)).
