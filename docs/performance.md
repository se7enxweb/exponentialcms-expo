# Performance

**What this is.** What makes an Exponential app fast on a phone: the cost of rendering rich text, long lists, image
sizes, data volume and request counts. **When to use it.** A screen that scrolls slowly, opens late, or uses too
much data.

Quick example, parse rich text once per item and give long lists a stable component:

```tsx
import { Text, View } from 'react-native';
import { parseRichText, type RichTextDocument } from '@exponentialcms/richtext';
import { createNativeRichText } from '@exponentialcms/expo';

const RichText = createNativeRichText({ Text, View }); // once, at module level

export function toTeasers(nodes: { name: string; intro: { xml: string } | null }[]): { name: string; intro: RichTextDocument }[] {
  return nodes.map((node) => ({ name: node.name, intro: parseRichText(node.intro?.xml ?? null) }));
}

export function Teaser({ intro }: { intro: RichTextDocument }) {
  return <RichText document={intro} />;
}
```

## Rich text

| Do | Why |
|---|---|
| call `createNativeRichText` once, at module level | each call returns a new component type; creating it in a render remounts the whole text every time |
| pass `document` in lists | `xml` is parsed on every render; `document` is parsed once |
| keep `styles` in a constant | a new object per render is fine for correctness but defeats memoization of your own components |
| use `excerpt(length:)` or `text` for teasers | a teaser does not need the whole body; `RichText { excerpt(length: 200) }` is plain text from the server |

Parsing a short article takes well under a millisecond; a long one (80 KB of XML) about 10 ms on a laptop and several
times that on a low-end phone. The component creates one React element per node: a very long body in a `ScrollView`
renders all of it at once. For very long texts, split the document's top-level blocks into the rows of a `FlatList`.

## Requests

- One query per screen: fields, relations and the image aliases of a screen in one request; the server batches.
- Persisted queries (`client.persisted`) for every screen of a released app: answered from the server's cache in about
  a millisecond, and short `GET` requests.
- `totalCount` costs a count query: leave it out of infinite lists, use `pageInfo.hasNextPage`.
- Page sizes of 10 to 25 for lists; the server caps at 100.

## Data volume

- Ask for the smallest image alias that fills the view; React Native's `Image` caches by URL.
- Ask only for the fields you show. Rich text XML is larger than its text.

## Startup

The package is small (three functions, no dependencies of its own besides its peers) and tree-shakable. It adds no
native module, so it does not change your app's binary size or start-up work.
