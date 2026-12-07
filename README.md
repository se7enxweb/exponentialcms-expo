# @exponentialcms/expo

[![CI](https://github.com/se7enxweb/exponentialcms-expo/actions/workflows/ci.yml/badge.svg)](https://github.com/se7enxweb/exponentialcms-expo/actions/workflows/ci.yml) [![Live integration](https://github.com/se7enxweb/exponentialcms-expo/actions/workflows/live.yml/badge.svg)](https://github.com/se7enxweb/exponentialcms-expo/actions/workflows/live.yml) [![License: MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later](https://img.shields.io/badge/license-MIT%20OR%20LGPL--2.1--or--later%20OR%20GPL--2.0--or--later-blue)](LICENSING.md)

[Expo](https://expo.dev) and React Native bindings for [Exponential](https://github.com/se7enxweb/exponential), for app
developers who show its content in a phone app: rich text rendered with native components, an image component for
image aliases, and the visitor's token in the secure store. Queries use `useQuery` of `@exponentialcms/react` (it
needs no DOM) and the client of `@exponentialcms/client`.

## Install

```bash
npm i @exponentialcms/expo @exponentialcms/client @exponentialcms/richtext @exponentialcms/react react
```

> Not on npm yet: until the first release, install from GitHub instead:
> `npm i github:se7enxweb/exponentialcms-expo github:se7enxweb/exponentialcms-client github:se7enxweb/exponentialcms-richtext github:se7enxweb/exponentialcms-react`.

Peer dependencies: `react` 18 or later, `@exponentialcms/client` ^1.0.0, `@exponentialcms/richtext` ^1.0.0. For
`useQuery`, add `@exponentialcms/react` ^1.0.0 (optional, not a peer). Your app brings React Native (or Expo) and, for sign-in,
`expo-secure-store`; this package imports neither. More: [docs/installation.md](docs/installation.md).

New here? The [5-minute Hello World](https://github.com/se7enxweb/create-exponentialcms/blob/main/docs/getting-started.md)
runs Exponential 6 in a container and puts a typed query on a page.

## Quick start

```tsx
import * as SecureStore from 'expo-secure-store';
import { Image, Linking, Text, View } from 'react-native';
import { createClient } from '@exponentialcms/client';
import { ExponentialProvider, useQuery } from '@exponentialcms/react';
import { createNativeImage, createNativeRichText, secureStoreAuth } from '@exponentialcms/expo';

const auth = secureStoreAuth(SecureStore);                     // the visitor's OAuth token, never an API key
const client = createClient({ url: 'https://www.example.com', siteaccess: 'site', auth });
const RichText = createNativeRichText({ Text, View, onLink: (href) => Linking.openURL(href) });
const ExpImage = createNativeImage({ Image, siteUrl: 'https://www.example.com' });

function Article({ alias }: { alias: string }) {
  const { data } = useQuery<{ node: any }>(
    'query ($alias: String) { node(urlAlias: $alias) { name ... on ng_article { image { alt variations(aliases: ["small", "large"]) { alias url width height } } body { xml } } } }',
    { alias });
  if (!data?.node) return null;
  return (
    <View>
      <Text accessibilityRole="header">{data.node.name}</Text>
      <ExpImage image={data.node.image} alias="small" srcSetAliases={['small', 'large']} style={{ width: '100%' }} />
      <RichText xml={data.node.body.xml} />
    </View>
  );
}
```

- `createNativeRichText({ Text, View, onLink, resolveLink, embed, styles })`: your components, so the package imports no
  React Native; headings, emphasis, links (with `accessibilityRole`), lists, tables, literals. Unsafe addresses are
  never opened.
- `createNativeImage({ Image, siteUrl })`: the `ExpImage` of apps, an image alias as your `Image` with its size, `alt`
  and accessibility label, and a list of sources for `srcSetAliases`.
- `imageSource(image, alias, siteUrl)`: `{ uri, width, height }` for `Image`; a site path gets the site address.
- `secureStoreAuth(SecureStore, key?, refresh?)`: a bearer token from the secure store, `setToken()`, `signOut()`.
- Subscriptions need a fetch that streams bodies (Expo SDK 52+ with `expo/fetch`); pass it as the client's `fetch`.

## Features

- **Rich text as native components**: `createNativeRichText({ Text, View, ... })` renders Exponential rich text
  (`ezxmltext`) as your `Text` and `View`: headings with `accessibilityRole="header"`, emphasis, lists as rows, tables,
  literals, custom tags, embedded objects through your `embed`.
- **Safe links**: only `http`, `https`, `mailto`, `tel` and paths become pressable; `resolveLink` turns links into the
  site into routes; `onLink` decides what opens.
- **Images**: `createNativeImage({ Image, siteUrl })` makes `ExpImage`, an image alias as your `Image` (React Native's
  or expo-image's) with its size, `alt` and accessibility label, and the `srcSetAliases` as a list of sources React
  Native chooses from by the laid-out size; `imageSource(image, alias, siteUrl)` gives the `{ uri, width, height }` of
  one alias. Site paths are made absolute, unsafe addresses refused.
- **Sign-in in the secure store**: `secureStoreAuth(SecureStore)` sends the visitor's OAuth token, refreshes once after
  a 401, and forgets it on sign-out. Never an API key in an app.
- **No React Native import**: works with styled components, React Native Web, and a test renderer.

## API reference

Every export with its signature and an example: [docs/api-reference.md](docs/api-reference.md) (generated from the
TSDoc of the source by `npm run docs:api`).

| Export | What it is |
|---|---|
| `createNativeRichText`, `NativeRichTextOptions`, `NativeRichTextProps`, `NativeStyle` | the `RichText` of apps |
| `createNativeImage`, `NativeImageOptions`, `NativeExpImageProps`, `NativeImageComponentProps`, `NativeImageSource`, `NativeResizeMode` | the `ExpImage` of apps |
| `imageSource`, `ImageVariations` | the `source` of one image alias |
| `secureStoreAuth`, `SecureStore` | the visitor's token in the secure store |

## Configuration

The main options; every option, prop and style key: [docs/configuration.md](docs/configuration.md).

| Function / component | Option | Type | Default |
|---|---|---|---|
| `createNativeRichText` | `Text`, `View` | your components | (required) |
| `createNativeRichText` | `onLink` | `(href, attributes) => void` | none: links are text |
| `createNativeRichText` | `resolveLink` | `(attributes) => string \| null \| undefined` | the stored `href` |
| `createNativeRichText` | `embed` | `(attributes, inline) => ReactNode` | embeds render nothing |
| `createNativeRichText` | `styles` | `Partial<Record<string, NativeStyle>>` | built-in styles |
| `createNativeImage` | `Image` | your `Image` (React Native's, expo-image's) | (required) |
| `createNativeImage` | `siteUrl` | `string` | none: only absolute addresses render |
| `ExpImage` (made by `createNativeImage`) | `image`, `alias` | `ImageVariations \| null \| undefined`, `string` | (required) |
| `ExpImage` | `srcSetAliases` | `string[]` | none |
| `ExpImage` | `style` | `NativeStyle` | the size of the alias |
| `ExpImage` | `alt` | `string` | `''` (decorative), used when the image has none |
| `ExpImage` | `resizeMode`, `testID` | `NativeResizeMode`, `string` | none |
| `secureStoreAuth` | `key` | `string` | `exponential.token` |
| `secureStoreAuth` | `refresh` | `() => Promise<boolean>` | none |

React Native has no `loading="lazy"`: an image loads when it is mounted, so long lists lazy-load by virtualizing
(`FlatList`).

## Errors

The package defines no error classes of its own. More: [docs/errors-and-retries.md](docs/errors-and-retries.md).

| Error | When | Where |
|---|---|---|
| client errors (`ExponentialError` subclasses) | a request failed | `useQuery().error` of `@exponentialcms/react`, or thrown by `client.request()` |
| `ExponentialGraphQLError` or `ExponentialHttpError` with `status` 401 | the stored token was refused and `refresh` did not store a new one | as above |
| `XmlParseError` (of `@exponentialcms/richtext`) | the rich text component got XML that does not parse | thrown during render: use an error boundary |
| rejections of your store | `expo-secure-store` failed (`setToken`, `signOut`, reading the token) | the promise you awaited |
| none | `imageSource` and `ExpImage` with a missing or unsafe image | `null` / nothing rendered |

## Runtime compatibility

| Runtime | Supported | Tested in CI |
|---|---|---|
| Node.js 20, 22, 24 (tests, examples) | yes | yes |
| React 19 | yes (18 and later, peer) | yes: the components run in `react-test-renderer`; React 18 not tested in CI |
| Expo SDK 50+ / React Native 0.73+ | yes | not tested in CI: no native code, the tests use stand-ins of `Text`, `View` and `Image` |
| React Native Web | current | not tested in CI |
| Exponential | 6.0 and later, GraphQL API on | through the client |

## Security

- **Never an API key in an app**: anybody can read an app's bundle, and its storage on a rooted device. Sign the
  visitor in (OAuth) and keep the token with `secureStoreAuth` in the secure store; personal API keys stay on a
  server.
- Rich text renders as native components (no HTML, no web view); only `http`, `https`, `mailto`, `tel` and paths
  become pressable, and `onLink` decides what opens.
- `imageSource` and `ExpImage` accept only `http(s):` addresses and paths of the site (made absolute with `siteUrl`);
  `javascript:`, `data:` and `//host` are refused; sizes only as positive integers. More: [docs/security.md](docs/security.md).

## Related packages

- [@exponentialcms/client](https://github.com/se7enxweb/exponentialcms-client): the GraphQL client and its auth strategies.
- [@exponentialcms/react](https://github.com/se7enxweb/exponentialcms-react): `ExponentialProvider` and `useQuery`, which work in React Native.
- [@exponentialcms/richtext](https://github.com/se7enxweb/exponentialcms-richtext): the rich text parser.
- [@exponentialcms/auth](https://github.com/se7enxweb/exponentialcms-auth): OAuth sign-in flows.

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

Exponential itself: [doc.exponential.earth](https://doc.exponential.earth/) and
[github.com/se7enxweb/exponential](https://github.com/se7enxweb/exponential).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The checks CI runs:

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
