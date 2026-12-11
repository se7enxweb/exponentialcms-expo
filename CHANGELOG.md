# Changelog

## 1.0.3 (2026-12-10)

- Updated: Published from GitHub Actions with npm provenance: the package page on npmjs.com links the commit
  and the workflow run that built this version. The code is the same as in 1.0.2.

## 1.0.2 (2026-12-09)

The first release on npm. The GitHub tag v1.0.0 marks an earlier state of this work and was never published
to npm; everything since the start of the package is listed here.

- Added: `createNativeImage({ Image, siteUrl })`, the `ExpImage` of apps: an image alias as your `Image` with its size,
  `alt` and accessibility label, and `srcSetAliases` as a list of sources React Native chooses from.
- Updated: `imageSource()` sets `width` and `height` only to positive integers; a negative or fractional size from the
  server is left out instead of reaching the layout.
- Updated: README follows the package standard (install, quick start, API reference, configuration, errors,
  runtime compatibility with what CI really tests, security, related packages, documentation, contributing).
- Updated: The license expression is `MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later`, in that order everywhere.
  LICENSING.md explains the choice, the texts are in the root (LICENSE-*) and in LICENSES/ with REUSE.toml, so
  GitHub and npm both detect the licenses.
- Added: CONTRIBUTING.md, and the release workflow: a tag `v<version>` on main publishes the package to npm with
  provenance after the release gates (metadata, license, docs, npm pack contents, publint, Are the types wrong?).
- Updated: documentation: guides for every topic, deep dives on rich text, images, offline reading, previews and
  subscriptions, an API reference generated from TSDoc, and 9 runnable examples; CI type-checks every code block and
  runs the examples.
- Added: `createNativeRichText()`, `imageSource()`, `secureStoreAuth()`.
