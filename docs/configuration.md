# Configuration reference

**What this is.** Every option and parameter of `@exponentialcms/expo`, with its type, default and an example:
the options of `createNativeRichText`, the props of the component it returns, every style key, and the parameters of
`imageSource` and `secureStoreAuth`. **When to use it.** Whenever you set one and want to know exactly what it does.

Quick example, every option of the rich text at once:

```tsx
import { Linking, Text, View } from 'react-native';
import { createNativeRichText } from '@exponentialcms/expo';

const RichText = createNativeRichText({
  Text,                                                    // required
  View,                                                    // required
  onLink: (href) => void Linking.openURL(href),            // links are pressable
  resolveLink: (link) => (link.nodeId ? `https://www.example.com/content/view/full/${link.nodeId}` : undefined),
  embed: (attributes, inline) => (inline ? null : <Text>[object {attributes.objectId}]</Text>),
  styles: { paragraph: { marginBottom: 12 } },
});
```

## `createNativeRichText(options)`: `NativeRichTextOptions`

| Option | Type | Default | Description |
|---|---|---|---|
| `Text` | `ComponentType<{ style?, onPress?, accessibilityRole?, children? }>` | (required) | Renders paragraphs, headings, inline emphasis, links, bullets and literals. React Native's `Text`, or a styled one. |
| `View` | `ComponentType<{ style?, children? }>` | (required) | Renders the document, lists, list items, tables, rows, cells and custom blocks. |
| `onLink` | `(href: string, attributes: LinkAttributes) => void` | none | Called when a link is pressed, with the safe address and the stored attributes. **Without it every link is plain text.** |
| `resolveLink` | `(attributes: LinkAttributes) => string \| null \| undefined` | none | The address of a link: a string replaces the stored `href`, `null` makes it plain text, `undefined` keeps the `href`. Called while rendering, for every link. |
| `embed` | `(attributes: EmbedAttributes, inline: boolean) => ReactNode` | none (embedded objects render nothing) | Renders `<embed>` (`inline: false`) and `<embed-inline>` (`inline: true`). |
| `styles` | `Partial<Record<string, NativeStyle>>` | the defaults below | Styles by element key; a given key **replaces** its default. |

```tsx
import { Text, View } from 'react-native';
import { createNativeRichText } from '@exponentialcms/expo';

// the smallest useful configuration: text only, links not pressable
const Plain = createNativeRichText({ Text, View });
```

### What the address of a link becomes

1. `resolveLink(attributes)` if given; `undefined` falls back to `attributes.href`.
2. `null` (or no `href` at all): plain text.
3. The anchor (`anchor_name`) is appended as `#anchor` unless the address already contains `#`.
4. `safeHref()` of `@exponentialcms/richtext`: only `http:`, `https:`, `mailto:`, `tel:` and addresses without a scheme
   pass; anything else (`javascript:`, `data:`, `myapp://`, `//host`) makes the link plain text.
5. With `onLink`: a pressable `Text` with the `link` style and `accessibilityRole="link"`.

### Style keys

| Key | Element | Default |
|---|---|---|
| `paragraph` | `Text` of a paragraph | none |
| `heading1` | `Text` of a level 1 heading | `{ fontSize: 28, fontWeight: 'bold' }` |
| `heading2` | level 2 | `{ fontSize: 24, fontWeight: 'bold' }` |
| `heading3` | level 3 | `{ fontSize: 20, fontWeight: 'bold' }` |
| `heading4` | level 4 | `{ fontSize: 18, fontWeight: 'bold' }` |
| `heading5` | level 5 | `{ fontSize: 16, fontWeight: 'bold' }` |
| `heading6` | level 6 | `{ fontSize: 14, fontWeight: 'bold' }` |
| `strong` | nested `Text` | `{ fontWeight: 'bold' }` |
| `emphasis` | nested `Text` | `{ fontStyle: 'italic' }` |
| `link` | pressable `Text` | `{ textDecorationLine: 'underline' }` |
| `list` | `View` of a list | none |
| `listItem` | `View` of one item (a row) | `{ flexDirection: 'row' }` |
| `bullet` | `Text` of `• ` or `1. ` | none |
| `listItemBody` | `View` beside the bullet | `{ flex: 1 }` |
| `literal` | `Text` of a literal (code) block | `{ fontFamily: 'monospace' }` |
| `table` | `View` of a table | none |
| `row` | `View` of a row | merged into `{ flexDirection: 'row' }` |
| `cell` | `View` of a cell | merged into `{ flex: colspan }` (1 without a colspan) |
| `custom:<name>` | `View` of a block custom tag `<custom name="<name>">` | none |

Replacing `listItem` drops its `flexDirection: 'row'`: include it in your style if you want the bullet beside the
text. `row` and `cell` are merged, so the table layout survives any style you give.

## The component: `NativeRichTextProps`

| Prop | Type | Default | Description |
|---|---|---|---|
| `xml` | `string \| null` | none | The stored XML of an `ezxmltext` field (`body { xml }` in the query). Parsed on every render. |
| `document` | `RichTextDocument` | none | A tree of `parseRichText()`; wins over `xml`. Parse once, render often. |

Neither given, or empty: an empty `View`. The prop `xml` is typed `string | null`: with `exactOptionalPropertyTypes`
write `xml={field?.xml ?? null}`.

## `imageSource(image, alias, siteUrl?)`

| Parameter | Type | Default | Description |
|---|---|---|---|
| `image` | `ImageVariations \| null \| undefined` | (required) | The `Image` value; `variations` must hold the alias. |
| `alias` | `string` | (required) | The image alias to use (`small`, `large` ...). |
| `siteUrl` | `string` | none | The site address, put in front of a path of the site. Trailing slashes are removed. Without it a path gives `null`. |

Returns `{ uri: string; width?: number; height?: number } | null`.

## `secureStoreAuth(store, key?, refresh?)`

| Parameter | Type | Default | Description |
|---|---|---|---|
| `store` | `SecureStore` | (required) | `expo-secure-store`, or any object with `getItemAsync`, `setItemAsync`, `deleteItemAsync`. |
| `key` | `string` | `'exponential.token'` | The storage key. Use one per site if an app talks to several. |
| `refresh` | `() => Promise<boolean>` | none | Called once after a 401; store a new token and return `true` to send the request again. |

Returns the client's `AuthStrategy` plus `setToken(token: string): Promise<void>` and `signOut(): Promise<void>`.

```ts
import * as SecureStore from 'expo-secure-store';
import { secureStoreAuth } from '@exponentialcms/expo';

declare function refreshWithOAuth(): Promise<string | null>;
const shopAuth = secureStoreAuth(SecureStore, 'shop.token', async () => {
  const token = await refreshWithOAuth();
  if (!token) return false;
  await SecureStore.setItemAsync('shop.token', token);
  return true;
});
```

## Client options that matter in an app

The client's own options are in `@exponentialcms/client`'s configuration reference. In an app these matter most:

| Option | Recommended in an app | Why |
|---|---|---|
| `url` | your site | the client appends `/api/graphql` |
| `siteaccess` | the siteaccess of the app's language | sent as `X-Siteaccess` |
| `auth` | `secureStoreAuth(SecureStore)` | the visitor's token |
| `timeoutMs` | 10 000 to 15 000 | mobile networks stall; fail sooner and show cached content |
| `retry` | defaults | queries are retried on network errors |
| `fetch` | `fetch` of `expo/fetch` for subscriptions | React Native's own fetch cannot stream |
| `acceptLanguage` | the device language | error messages in the visitor's language |
