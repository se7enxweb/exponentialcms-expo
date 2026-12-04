# Documentation of @exponentialcms/expo

**What this is.** The map of every page about `@exponentialcms/expo`, the Expo and React Native bindings for
Exponential: rich text as native components, image sources for image aliases, and the visitor's token in the secure
store. **When to use it.** Start here.

Quick example:

```tsx
import { Text, View } from 'react-native';
import { createNativeRichText } from '@exponentialcms/expo';

export const RichText = createNativeRichText({ Text, View });
```

## Start here

| You are | Read, in this order |
|---|---|
| **new to Exponential or this package** | [getting-started.md](getting-started.md), [exponential-background.md](exponential-background.md), [examples 01, 02, 07, 08](../examples/README.md), [glossary.md](glossary.md) |
| **an app developer** (Expo, React Native, Expo Router) | [rich-text.md](rich-text.md), [images.md](images.md), [authentication.md](authentication.md), [offline.md](offline.md), [configuration.md](configuration.md), [testing.md](testing.md) |
| **operations** (the site behind the app, releases) | [security.md](security.md), [performance.md](performance.md), [caching.md](caching.md), [troubleshooting.md](troubleshooting.md), [exponential-background.md](exponential-background.md) |
| **a maintainer** of this package | [maintainers.md](maintainers.md), [api-reference.md](api-reference.md), [upgrading.md](upgrading.md) |

## All pages

| Page | What it covers |
|---|---|
| [getting-started.md](getting-started.md) | the first hour, step by step |
| [installation.md](installation.md) | package managers, peers, platforms, pnpm and Metro |
| [configuration.md](configuration.md) | every option, prop, style key and parameter |
| [api-reference.md](api-reference.md) | every export, generated from the source |
| [authentication.md](authentication.md) | anonymous, OAuth tokens in the secure store, refresh, sign-out, why never a key |
| [errors-and-retries.md](errors-and-retries.md) | what throws, the client's errors on a phone, retries and timeouts |
| [caching.md](caching.md) | the caches, persisted queries in apps, freshness |
| [rendering-ssr-ssg-edge.md](rendering-ssr-ssg-edge.md) | device, Expo web, static export, server output |
| [i18n.md](i18n.md) | content languages, RTL, accessibility, dates |
| [testing.md](testing.md) | stand-ins, the test renderer, the mock site, a memory store |
| [security.md](security.md) | the model, what the package does, what you must do |
| [performance.md](performance.md) | rich text cost, lists, requests, data volume |
| [rich-text.md](rich-text.md) | deep dive: element mapping, links, embeds, styles, accessibility, limits |
| [images.md](images.md) | deep dive: aliases, sources, sizes, caching |
| [offline.md](offline.md) | deep dive: the read-through recipe and its rules |
| [previews-and-deep-links.md](previews-and-deep-links.md) | deep dive: drafts on a phone |
| [subscriptions.md](subscriptions.md) | deep dive: live updates with `expo/fetch` |
| [exponential-background.md](exponential-background.md) | the server: end point, keys, siteaccesses, content model, datatypes, cache tags, events, webhooks |
| [troubleshooting.md](troubleshooting.md) | symptom, cause, fix |
| [faq.md](faq.md) | short answers |
| [glossary.md](glossary.md) | the terms these pages use |
| [upgrading.md](upgrading.md) | versions and deprecation policy |
| [maintainers.md](maintainers.md) | architecture, build, CI, adding things, releasing |

## Conventions

TypeScript and TSX blocks are compiled in CI against the built package. App-side modules (`react-native`,
`expo-secure-store`, `expo/fetch`, `expo-router`, `@exponentialcms/react`) are declared in `scripts/doc-shims.d.ts`;
blocks may use the ambient `client`, `auth` and `siteUrl` of `scripts/doc-globals.d.ts`.
