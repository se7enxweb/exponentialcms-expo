# @exponentialcms/expo

[![CI](https://github.com/se7enxweb/exponentialcms-expo/actions/workflows/ci.yml/badge.svg)](https://github.com/se7enxweb/exponentialcms-expo/actions/workflows/ci.yml) [![Live integration](https://github.com/se7enxweb/exponentialcms-expo/actions/workflows/live.yml/badge.svg)](https://github.com/se7enxweb/exponentialcms-expo/actions/workflows/live.yml)

[Expo](https://expo.dev) and React Native bindings for [Exponential](https://github.com/se7enxweb/exponential): rich text
rendered with native components, image sources for image aliases, and the visitor's token in the secure store.
Queries use `useQuery` of `@exponentialcms/react` (it needs no DOM) and the client of `@exponentialcms/client`.

> Status: 1.0.0, not published yet. Peers: `react`, `@exponentialcms/client`, `@exponentialcms/richtext`.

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

## License

GNU General Public License v2.0 or (at your option) any later version. Copyright (C) Exponential Foundation and 7x.
