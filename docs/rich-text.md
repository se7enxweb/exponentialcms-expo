# Rich text (deep dive)

**What this is.** Everything `createNativeRichText` does with Exponential rich text (`ezxmltext`): how each stored
element becomes `Text` and `View`, links, embeds, styles, accessibility, and the limits. **When to use it.** Styling
article bodies, routing links, or rendering embedded content.

Quick example:

```tsx
import { Linking, Text, View } from 'react-native';
import { createNativeRichText } from '@exponentialcms/expo';

const RichText = createNativeRichText({ Text, View, onLink: (href) => void Linking.openURL(href) });

export function Body({ xml }: { xml: string | null }) {
  return <RichText xml={xml} />;
}
```

## How it works

1. The component parses the `xml` prop with `parseRichText` of `@exponentialcms/richtext` into a tree of blocks and
   inline nodes (or takes the `document` prop as it is).
2. It walks the tree and builds React elements with **your** `Text` and `View` (so the package imports no React
   Native).
3. The whole document is wrapped in one `View`.

## Element mapping

| Node of the tree | Built as | Style key | Extras |
|---|---|---|---|
| document | `View` | none | |
| paragraph | `Text` | `paragraph` | inline children inside |
| heading (level 1 to 6) | `Text` | `heading1` ... `heading6` | `accessibilityRole="header"` |
| list (`ul`/`ol`) | `View` | `list` | |
| list item | `View` (row) | `listItem` | a bullet `Text` (`• `, or `1. `, `2. ` ...) with style `bullet`, then a body `View` with style `listItemBody` |
| table | `View` | `table` | |
| table row | `View` | `{ flexDirection: 'row', ...row }` | |
| table cell | `View` | `{ flex: colspan ?? 1, ...cell }` | block children inside |
| literal (code) | `Text` | `literal` | the value as it is, line breaks kept |
| block embed | whatever `embed(attributes, false)` returns | | nothing without `embed` |
| block custom tag | `View` | `custom:<name>` | its children |
| text | a string | | |
| line break | `'\n'` | | |
| anchor (`<anchor>`) | nothing | | |
| strong | nested `Text` | `strong` | |
| emphasis | nested `Text` | `emphasis` | |
| link | nested pressable `Text`, or its children only | `link` | `accessibilityRole="link"`, `onPress` |
| inline embed | whatever `embed(attributes, true)` returns | | |
| inline custom tag | its children | | the tag itself is dropped |

Text nodes always sit inside a `Text` (a paragraph, heading, literal or bullet), as React Native requires.

## Links in detail

| Step | |
|---|---|
| 1 | `resolveLink(attributes)`: a string replaces the address; `null` means plain text; `undefined` keeps `attributes.href` |
| 2 | no address: plain text (the link's children, without a `Text` of its own) |
| 3 | `attributes.anchor` is appended as `#anchor` unless the address contains `#` already |
| 4 | `safeHref()`: `http:`, `https:`, `mailto:`, `tel:` and addresses without a scheme pass; anything else is plain text |
| 5 | without `onLink`: plain text; with it: a `Text` with `onPress={() => onLink(href, attributes)}` |

`attributes` (`LinkAttributes` of `@exponentialcms/richtext`) has `href`, `nodeId`, `objectId`, `urlId`,
`nodeRemoteId`, `objectRemoteId`, `anchor`, `target`, `title` and `className` as stored. Links into the site are stored as ids (`node_id`, `object_id`, `url_id`):
`resolveLink` is where they become routes.

```tsx
import { Linking, Text, View } from 'react-native';
import { router } from 'expo-router';
import { createNativeRichText } from '@exponentialcms/expo';

export const ArticleText = createNativeRichText({
  Text,
  View,
  resolveLink: (link) => {
    if (link.nodeId) return `/content/${link.nodeId}`;
    if (link.objectId) return `/object/${link.objectId}`;
    return undefined; // keep href
  },
  onLink: (href) => {
    if (href.startsWith('/')) router.push(href);
    else void Linking.openURL(href);
  },
});
```

## Embeds

`embed(attributes, inline)` gets `EmbedAttributes`: `objectId`, `nodeId`, `size`, `align`, `view`, `className`, and
`raw` with every attribute as stored (`custom:...` attributes included). The
rich text holds only the id: the embedded object's data must come from somewhere else, ideally the same query
(`... on ng_article { body { xml } related { id name ... } }`) or a second query in your embed component.

```tsx
import { Text } from 'react-native';
import { useQuery } from '@exponentialcms/react';

export function EmbeddedObject({ id }: { id: number }) {
  const { data } = useQuery<{ content: { name: string } | null }>('query ($id: Int) { content(id: $id) { name } }', { id });
  return <Text>{data?.content?.name ?? ''}</Text>;
}
// createNativeRichText({ Text, View, embed: (a) => (a.objectId ? <EmbeddedObject id={a.objectId} /> : null) })
```

## Styles

A style you give for a key replaces the default of that key (see the table in
[configuration.md](configuration.md#style-keys)); rows and cells are merged with their layout. Fonts: React Native has
no font fallback across weights for custom fonts; set `fontFamily` per key (`heading1: { fontFamily: 'Inter-Bold' }`)
rather than relying on `fontWeight`.

## Accessibility

- Headings: `accessibilityRole="header"`, so screen readers can jump between them.
- Links: `accessibilityRole="link"`; the link's text is its label.
- Lists: the bullet is a separate `Text`; VoiceOver and TalkBack read it before the item.
- Tables: rendered as rows of views; screen readers read them cell by cell, with no header semantics.
- Images (embeds) are yours: give them `accessibilityLabel` from the object's alt text.

## Limits

| Limit | |
|---|---|
| malformed XML | `parseRichText` throws `XmlParseError` while rendering: parse yourself or use an error boundary |
| nesting | the parser refuses documents nested deeper than 256 elements |
| tables | no header row semantics, no `rowspan`, column widths by `colspan` only |
| alignment, classes | stored `align` and `className` are parsed but not rendered; use `custom:<name>` styles for custom tags |
| inline custom tags | rendered as their children only |
| anchors | `<anchor>` targets render nothing; scrolling to an anchor is up to your app |
| very long texts | everything renders at once; split long documents into `FlatList` rows |
