# Maintainer guide

**What this is.** How `@exponentialcms/expo` is built, tested, documented and released: architecture, build, CI, how
to add an element or option, following the server and the rich text package, and the release checklist. **When to
use it.** Before your first pull request, and before every release.

Quick example, the full local check that CI runs:

```bash
npm ci
npm run lint && npm run typecheck && npm test && npm run build && npm run docs:check && npm run examples && npm pack --dry-run
```

## Architecture

```text
src/
  index.ts      the public API: every export, nothing else
  richtext.ts   createNativeRichText: the tree of @exponentialcms/richtext to Text and View elements
  native.ts     imageSource and secureStoreAuth
test/           node:test with react-test-renderer and stand-ins for Text and View
examples/       runnable examples; _mock/ holds the mock site and the native stand-ins
scripts/        build, tests, docs and examples tooling; doc-shims.d.ts declares react-native, expo-* and
                @exponentialcms/react for the doc check only
docs/           these documents; api-reference.md is generated
```

Design rules:

- **No React Native import.** Components come from the app. This keeps the package testable in Node, usable with
  React Native Web and styled components, and free of native code.
- **The richtext package parses.** This package only maps its tree; parsing, entities, limits and `safeHref` live in
  `@exponentialcms/richtext`.
- **Safe by default.** Links pass `safeHref`; image sources must be `http(s)`; no HTML is interpreted.
- **No state.** Nothing is cached between calls.

## Build and scripts

| Script | Does |
|---|---|
| `npm run build` | ESM and CommonJS builds in `dist/` |
| `npm run typecheck` | `tsc --noEmit` over `src` and `test` |
| `npm run lint` | ESLint (typescript-eslint strict) |
| `npm test` | compiles `test/` and runs it with `node --test` |
| `npm run docs:api` | regenerates `docs/api-reference.md` from TSDoc |
| `npm run docs:check` | fails on a stale API reference or an export without TSDoc or `@example`, then type-checks every TypeScript block of the README, the docs and the example READMEs against the built package |
| `npm run examples` | compiles `examples/` and runs each against the mock |

`docs:check` and `examples` import the package by its own name, resolved to `dist/`: build first. On a shared host
run builds niced and one at a time.

## CI

`.github/workflows/ci.yml` runs lint, typecheck, test, build, docs:check, examples and `npm pack --dry-run` on Node
20, 22 and 24 for every push to `main` and every pull request. `live.yml` runs a daily check against a live
Exponential 6 site.

## Documentation rules

- Every export has a TSDoc summary and a ` ```ts ` `@example` (CI enforces it). Never edit `docs/api-reference.md` by
  hand.
- Every Markdown code block names its language; `ts` and `tsx` blocks are compiled. App-side modules are declared in
  `scripts/doc-shims.d.ts`; keep those declarations true to the real modules.
- Every page opens with "What this is / When to use it" and a quick example. Use the terms of
  [glossary.md](glossary.md).

## Adding things

### A new element of the rich text

When `@exponentialcms/richtext` adds a node type, the switches in `richtext.ts` render it as nothing: their callbacks
return `ReactNode`, which includes `undefined`, so TypeScript does not report the missing `case`. Compare the `Block`
and `Inline` unions of the richtext package with the cases after every richtext upgrade. Add the case, choose a style key, document it in the mapping table of
[rich-text.md](rich-text.md) and the style table of [configuration.md](configuration.md#style-keys), and render it in
example 02.

### A new datatype or field

Fields come from the client's queries; this package needs no change for a new datatype unless it is rich text or an
image. A new image-like type that also has `variations` works with `imageSource` as it is. Value types belong in
`@exponentialcms/datatypes`, generated types in `@exponentialcms/codegen`.

### A new option

Add it to `NativeRichTextOptions` with a TSDoc comment stating the default, keep the default behaviour, test it,
and document it in [configuration.md](configuration.md).

## Following the schema

The package reads two shapes of the API: `RichText { xml }` and `Image { variations(aliases:) { alias url width height }
alt }`. If the server changes either, update `ImageVariations` and the examples' mock answers, and note it in the
changelog. Regenerating types from a site's schema is the job of `@exponentialcms/codegen`.

## Release checklist

Releases are made by a maintainer, by hand. **A published version is permanent**: never changed, replaced or
withdrawn. Mistakes are fixed by the next version.

1. Choose the version by [upgrading.md](upgrading.md); check existing tags with
   `git tag -l 'v*' --sort=version:refname` and `npm view @exponentialcms/expo versions`.
2. Update `version` and the `CHANGELOG.md` heading in one commit; raise the peer ranges if a newer client or richtext is
   required.
3. CI green on `main`; `npm pack` and inspect the tarball (`dist/`, `src/`, `docs/`, README, LICENSE, CHANGELOG).
4. Tag `v<version>`, publish with the maintainers' credentials, create the GitHub release.
5. Never move or re-create a tag; never re-publish a version.
