# Getting started

**What this is.** A guided first hour with `@exponentialcms/expo`: from an Expo app to a screen that shows an
Exponential article with its image and rich text, then sign-in, links and offline reading. **When to use it.** You
build an Expo or React Native app on content from an Exponential site. Stop at any step once you have what you need.

Quick example, the whole idea:

```tsx
import { Linking, Text, View } from 'react-native';
import { createNativeRichText } from '@exponentialcms/expo';

const RichText = createNativeRichText({ Text, View, onLink: (href) => void Linking.openURL(href) });

export function Body({ xml }: { xml: string }) {
  return <RichText xml={xml} />;
}
```

## What the package does, and what it does not

| It gives you | It does not |
|---|---|
| `createNativeRichText`: rich text (`ezxmltext`) as native `Text` and `View` | fetch data: use `useQuery` of `@exponentialcms/react` (it needs no DOM) or the client |
| `imageSource`: an `Image` source for an image alias | resize images: the server makes the aliases |
| `secureStoreAuth`: the visitor's OAuth token in the secure store | run the OAuth sign-in flow: use `expo-auth-session` or your own |
| | cache or work offline: see [offline.md](offline.md) |

It imports no React Native module itself: you pass your `Text` and `View`. So it also works with styled components,
React Native Web, or a test renderer.

## Before you start

| You need | Check |
|---|---|
| an Expo (SDK 50 or later) or React Native app with React 18 or later | `npx expo --version` |
| an Exponential 6 site with the GraphQL API on in a siteaccess | `curl -s https://<host>/api/graphql -H 'Content-Type: application/json' -d '{"query":"{siteaccess{name}}"}'` |
| the peers: `@exponentialcms/client`, `@exponentialcms/richtext` | installed in step 1 |

## Step 1: install

```bash
npx expo install expo-secure-store
npm install @exponentialcms/expo @exponentialcms/client @exponentialcms/richtext @exponentialcms/react
```

Until the npm release, install from GitHub: see [installation.md](installation.md).

## Step 2: one client for the app

```ts
// lib/exponential.ts
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@exponentialcms/client';
import { secureStoreAuth } from '@exponentialcms/expo';

export const auth = secureStoreAuth(SecureStore);
export const client = createClient({ url: 'https://www.example.com', siteaccess: 'site', auth });
```

Without a stored token the client reads anonymously, which is what most content apps need. Never put an API key
here: see [authentication.md](authentication.md).

## Step 3: a screen with a query

```tsx
import { Text, View } from 'react-native';
import { ExponentialProvider, useQuery } from '@exponentialcms/react';

interface ArticleData {
  node: { name: string } | null;
}

function Article({ alias }: { alias: string }) {
  const { data, loading, error } = useQuery<ArticleData>(
    'query ($alias: String) { node(urlAlias: $alias) { name } }',
    { alias },
  );
  if (loading) return <Text>Loading</Text>;
  if (error || !data?.node) return <Text>Not found</Text>;
  return <Text accessibilityRole="header">{data.node.name}</Text>;
}

export default function App() {
  return (
    <ExponentialProvider client={client}>
      <View><Article alias="about" /></View>
    </ExponentialProvider>
  );
}
```

## Step 4: rich text

Ask for the stored XML of the field (`body { xml }`) and render it:

```tsx
import { Linking, Text, View } from 'react-native';
import { createNativeRichText } from '@exponentialcms/expo';

const RichText = createNativeRichText({
  Text,
  View,
  onLink: (href) => void Linking.openURL(href),
  styles: { paragraph: { fontSize: 16, lineHeight: 24, marginBottom: 12 } },
});

export function ArticleBody({ xml }: { xml: string | null }) {
  return <RichText xml={xml} />;
}
```

Create the component **once**, outside your screens: `createNativeRichText` returns a new component type each call.
Every element and style: [rich-text.md](rich-text.md).

## Step 5: images

```tsx
import { Image } from 'react-native';
import { imageSource, type ImageVariations } from '@exponentialcms/expo';

export function Hero({ image }: { image: ImageVariations | null }) {
  const source = imageSource(image, 'large', 'https://www.example.com');
  return source ? <Image source={source} accessibilityLabel={image?.alt ?? ''} /> : null;
}
```

Ask for the aliases in the query: `image { alt variations(aliases: ["large"]) { alias url width height } }`. Details:
[images.md](images.md).

## Step 6: links into the site

A link to another article is stored as a node or object id. Turn it into a screen of your app:

```tsx
import { Linking, Text, View } from 'react-native';
import { router } from 'expo-router';
import { createNativeRichText } from '@exponentialcms/expo';

export const RichText = createNativeRichText({
  Text,
  View,
  resolveLink: (link) => (link.nodeId ? `/content/${link.nodeId}` : undefined),
  onLink: (href) => (href.startsWith('/') ? router.push(href) : void Linking.openURL(href)),
});
```

## Step 7: sign-in

After your OAuth flow returns a token, store it; the client sends it from then on:

```ts
await auth.setToken('the-access-token');
// ...
await auth.signOut();
```

## Where next

| You want to | Read |
|---|---|
| every option | [configuration.md](configuration.md) |
| every export | [api-reference.md](api-reference.md) |
| offline reading | [offline.md](offline.md) |
| show drafts to editors on a phone | [previews-and-deep-links.md](previews-and-deep-links.md) |
| live updates | [subscriptions.md](subscriptions.md) |
| test without a phone | [testing.md](testing.md) |
| copy-paste programs | [examples/](../examples/README.md) |
