# 03: Links

**Shows:** the `onLink` and `resolveLink` options of `createNativeRichText()`, anchors, and unsafe addresses.

```bash
npm run build && npm run examples -- 03
```

| `resolveLink` returns | The link |
|---|---|
| a string | goes to that address: an absolute `http(s)` URL, `mailto:`, `tel:`, or a path such as `/content/60` that your `onLink` routes inside the app |
| `undefined` (or no `resolveLink`) | goes to the stored `href` |
| `null` | is rendered as plain text |

Every address then passes `safeHref` of `@exponentialcms/richtext`, which lets through only `http:`, `https:`,
`mailto:`, `tel:` and addresses without a scheme. `javascript:`, `data:` **and custom app schemes such as
`myapp://`** never become pressable: route inside the app with paths instead, as the example does. An `anchor_name` is appended as `#anchor` unless the address already has one. Note that
`Linking.openURL` refuses relative addresses (`/about`): resolve links into the site to absolute addresses or routes.
