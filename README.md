# @exponentialcms/expo

[![CI](https://github.com/se7enxweb/exponentialcms-expo/actions/workflows/ci.yml/badge.svg)](https://github.com/se7enxweb/exponentialcms-expo/actions/workflows/ci.yml) [![Live integration](https://github.com/se7enxweb/exponentialcms-expo/actions/workflows/live.yml/badge.svg)](https://github.com/se7enxweb/exponentialcms-expo/actions/workflows/live.yml) [![License: MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later](https://img.shields.io/badge/license-MIT%20OR%20LGPL--2.1--or--later%20OR%20GPL--2.0--or--later-blue)](LICENSING.md) ![npm: not published yet](https://img.shields.io/badge/npm-not%20published%20yet-lightgrey)

[Expo](https://expo.dev) and React Native bindings for [Exponential](https://github.com/se7enxweb/exponential): rich text
rendered with native components, image sources for image aliases, and the visitor's token in the secure store.
Queries use `useQuery` of `@exponentialcms/react` (it needs no DOM) and the client of `@exponentialcms/client`.

> Status: 1.0.0, not published yet. Peers: `react`, `@exponentialcms/client`, `@exponentialcms/richtext`.

> New here? The [5-minute Hello World](https://github.com/se7enxweb/create-exponentialcms/blob/main/docs/getting-started.md) runs Exponential 6 in a container and puts a typed query on a page.

```tsx
import * as SecureStore from 'expo-secure-store';
import { Image, Linking, Text, View } from 'react-native';
import { createClient } from '@exponentialcms/client';
import { ExponentialProvider, useQuery } from '@exponentialcms/react';
import { createNativeRichText, imageSource, secureStoreAuth } from '@exponentialcms/expo';

const auth = secureStoreAuth(SecureStore);                     // the visitor's OAuth token, never an API key
const client = createClient({ url: 'https://www.example.com', siteaccess: 'site', auth });
const RichText = createNativeRichText({ Text, View, onLink: (href) => Linking.openURL(href) });

function Article({ alias }: { alias: string }) {
  const { data } = useQuery<{ node: any }>(
    'query ($alias: String) { node(urlAlias: $alias) { name ... on ng_article { image { variations(aliases: ["small"]) { alias url width height } } body { xml } } } }',
    { alias });
  if (!data?.node) return null;
  const source = imageSource(data.node.image, 'small', 'https://www.example.com');
  return (
    <View>
      <Text accessibilityRole="header">{data.node.name}</Text>
      {source && <Image source={source} />}
      <RichText xml={data.node.body.xml} />
    </View>
  );
}
```

- `createNativeRichText({ Text, View, onLink, resolveLink, embed, styles })`: your components, so the package imports no
  React Native; headings, emphasis, links (with `accessibilityRole`), lists, tables, literals. Unsafe addresses are
  never opened.
- `imageSource(image, alias, siteUrl)`: `{ uri, width, height }` for `Image`; a site path gets the site address.
- `secureStoreAuth(SecureStore, key?, refresh?)`: a bearer token from the secure store, `setToken()`, `signOut()`.
- Subscriptions need a fetch that streams bodies (Expo SDK 52+ with `expo/fetch`); pass it as the client's `fetch`.

## Features

- **Rich text as native components**: `createNativeRichText({ Text, View, ... })` renders Exponential rich text
  (`ezxmltext`) as your `Text` and `View`: headings with `accessibilityRole="header"`, emphasis, lists as rows, tables,
  literals, custom tags, embedded objects through your `embed`.
- **Safe links**: only `http`, `https`, `mailto`, `tel` and paths become pressable; `resolveLink` turns links into the
  site into routes; `onLink` decides what opens.
- **Image sources**: `imageSource(image, alias, siteUrl)` gives React Native's `Image` a `{ uri, width, height }`, with
  site paths made absolute and unsafe addresses refused.
- **Sign-in in the secure store**: `secureStoreAuth(SecureStore)` sends the visitor's OAuth token, refreshes once after
  a 401, and forgets it on sign-out. Never an API key in an app.
- **No React Native import**: works with styled components, React Native Web, and a test renderer.

## Compatibility

| | Supported | Tested in CI |
|---|---|---|
| Node.js (tests, examples) | 20, 22, 24 | yes |
| React | 18 and later (peer) | 19 in CI |
| Expo SDK / React Native | SDK 50+ / 0.73+ | no (no native code; stand-ins in CI) |
| React Native Web | current | no |
| `@exponentialcms/client`, `@exponentialcms/richtext` | 1.x (peers) | yes |
| Exponential | 6.0 and later, GraphQL API on | through the client |

## Documentation

Start at **[docs/README.md](docs/README.md)**: reading paths for beginners, app developers, operations and
maintainers.

| | |
|---|---|
| [Getting started](docs/getting-started.md) | the first hour |
| [Installation](docs/installation.md) | package managers, peers, platforms |
| [Configuration](docs/configuration.md) | every option, prop and style key |
| [API reference](docs/api-reference.md) | every export, generated from the source |
| [Rich text](docs/rich-text.md), [Images](docs/images.md) | deep dives |
| [Authentication](docs/authentication.md), [Security](docs/security.md) | tokens, never keys |
| [Offline](docs/offline.md), [Caching](docs/caching.md), [Subscriptions](docs/subscriptions.md) | data on a phone |
| [Previews and deep links](docs/previews-and-deep-links.md) | drafts for editors |
| [Errors](docs/errors-and-retries.md), [Testing](docs/testing.md), [Performance](docs/performance.md) | |
| [Troubleshooting](docs/troubleshooting.md), [FAQ](docs/faq.md), [Glossary](docs/glossary.md) | help |
| [Exponential background](docs/exponential-background.md), [Upgrading](docs/upgrading.md), [Maintainers](docs/maintainers.md) | |
| [Examples](examples/README.md) | 9 runnable programs |

## Development

```bash
npm ci
npm run lint && npm run typecheck && npm test && npm run build && npm run docs:check && npm run examples
```

## License

Available under the MIT License, the GNU Lesser General Public License v2.1 or later, or the GNU General Public
License v2.0 or later, at your choice: `MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later`.

Copyright (c) 2026 7x (se7enx.com); Copyright (C) Exponential Foundation and 7x. See [LICENSING.md](LICENSING.md)
and the license texts [LICENSE-MIT](LICENSE-MIT), [LICENSE-LGPL-2.1-or-later](LICENSE-LGPL-2.1-or-later) and
[LICENSE-GPL-2.0-or-later](LICENSE-GPL-2.0-or-later).
