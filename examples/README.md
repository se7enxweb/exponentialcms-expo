# Examples

**What this is.** Runnable programs that cover every export of `@exponentialcms/expo`, each asserting what it builds.
They run in Node with stand-ins for `Text`, `View` and `Image` ([`_mock/native.ts`](_mock/native.ts)), a test
renderer and a mock site ([`_mock/site.ts`](_mock/site.ts)), and they run in CI. **When to use it.** Copy the one
closest to your need.

Quick example, run them all:

```bash
npm ci && npm run build && npm run examples
```

Run one by its number: `npm run examples -- 03`.

| # | Example | Shows |
|---|---|---|
| 01 | [quickstart](01-quickstart/) | a query, `imageSource`, `createNativeRichText` on one screen |
| 02 | [rich-text-elements](02-rich-text-elements/) | every element and what it becomes |
| 03 | [links](03-links/) | `onLink`, `resolveLink`, anchors, unsafe and custom-scheme addresses |
| 04 | [styles](04-styles/) | `styles`, `NativeStyle`, replacing defaults, custom tags |
| 05 | [embeds](05-embeds/) | `embed` for block and inline embedded objects |
| 06 | [document-prop](06-document-prop/) | `NativeRichTextProps`: `xml`, `document`, empty input, `XmlParseError` |
| 07 | [image-source](07-image-source/) | `imageSource`, `ImageVariations`, every refusal |
| 08 | [secure-store-auth](08-secure-store-auth/) | `secureStoreAuth`, `SecureStore`, refresh after 401, sign-out, keys |
| 09 | [offline-cache](09-offline-cache/) | a read-through cache recipe around the client |

## In an app

Replace the stand-ins with `react-native`'s components, the memory store with `expo-secure-store`, and drop the
client's `fetch` option. The rest of each example is app code as it is.
