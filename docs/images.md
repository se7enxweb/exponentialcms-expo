# Images (deep dive)

**What this is.** How `imageSource` turns an Exponential `Image` field into a React Native `Image` source, which
aliases to ask for, sizes, safety, and caching. **When to use it.** Showing article images, teasers and galleries.

Quick example:

```tsx
import { Image } from 'react-native';
import { imageSource, type ImageVariations } from '@exponentialcms/expo';

export function Picture({ image }: { image: ImageVariations | null }) {
  const source = imageSource(image, 'medium', 'https://www.example.com');
  return source ? <Image source={source} accessibilityLabel={image?.alt ?? ''} /> : null;
}
```

## Asking for images

An `ezimage` field is an `Image` in GraphQL. Ask for the aliases you use, by name:

```graphql
{ node(urlAlias: "about") { ... on ng_article { image { alt variations(aliases: ["small", "large"]) { alias url width height } } } } }
```

The server makes each alias once (sizes are configured on the site, `image.ini`). An alias it does not know is
refused with `BAD_USER_INPUT`.

## The image component: `createNativeImage`

`createNativeImage({ Image, siteUrl })` makes `ExpImage`, this package's form of the `ExpImage` component of
`@exponentialcms/react`: an image alias as your `Image` (React Native's or expo-image's), with

- `source`: the alias, made absolute with `siteUrl`; with `srcSetAliases`, a list of sources (React Native's form of
  `srcset`: it picks the one that fits the size the image is laid out at);
- `style`: the width and height of the alias, or your `style` plus the alias's `aspectRatio`;
- `alt` and `accessibilityLabel` from the image (or the `alt` prop); an empty text marks the image as decorative
  (`accessible: false`).

It renders nothing when the alias was not asked for or its address is not safe.

```tsx
import { Image } from 'react-native';
import { createNativeImage, type ImageVariations } from '@exponentialcms/expo';

const ExpImage = createNativeImage({ Image, siteUrl: 'https://www.example.com' });

export function Hero({ image }: { image: ImageVariations | null }) {
  return <ExpImage image={image} alias="i1200" srcSetAliases={['i480', 'i1200']} style={{ width: '100%' }} resizeMode="cover" />;
}
```

React Native has no `loading="lazy"`: an image loads when it is mounted. In long lists, `FlatList` mounts only what
is near the screen, which is the lazy loading of an app.

## What `imageSource` returns

| Stored `url` | `siteUrl` | Result |
|---|---|---|
| `/var/site/storage/images/a.jpg` | `https://www.example.com` | `{ uri: 'https://www.example.com/var/site/storage/images/a.jpg', width, height }` |
| `/var/...` | none | `null` (an app has no origin to resolve a path against) |
| `https://cdn.example.com/a.jpg` | any | `{ uri: 'https://cdn.example.com/a.jpg', ... }` |
| `http://...` | any | kept; iOS blocks plain `http:` in release builds |
| `//other-host/a.jpg`, `javascript:...`, `data:...` | any | `null` |
| `null`, or the alias missing | any | `null` |

`width` and `height` are copied when they are truthy numbers. The address is trimmed. A trailing slash of `siteUrl`
is removed before joining.

## Sizes

React Native's `Image` needs a size for network images. With `width` and `height` in the source it has an intrinsic
size; to fit the screen width, keep the ratio:

```tsx
import { Image, useWindowDimensions } from 'react-native';
import { imageSource, type ImageVariations } from '@exponentialcms/expo';

export function FullWidth({ image }: { image: ImageVariations | null }) {
  const { width } = useWindowDimensions();
  const source = imageSource(image, 'large', 'https://www.example.com');
  if (!source) return null;
  const ratio = source.width && source.height ? source.width / source.height : 16 / 9;
  return <Image source={source} style={{ width, aspectRatio: ratio }} accessibilityLabel={image?.alt ?? ''} />;
}
```

## Choosing an alias

| View | Alias |
|---|---|
| list thumbnails | the smallest that is at least the thumbnail's size times the device's pixel ratio |
| article hero | one close to the screen width times the pixel ratio |
| zoomable gallery | the original or a large alias, loaded on demand |

There is no `srcset` in React Native: pick the alias in code by `PixelRatio.get()` and the view width.

## Caching

`Image` caches by URL; an alias URL changes when the image changes, so cached copies never go stale. `expo-image`
adds a disk cache and placeholders: pass it the same `source`.

## Alt text

`alt` is the editor's alternative text. Pass it as `accessibilityLabel`; for decorative images use
`accessible={false}`.
