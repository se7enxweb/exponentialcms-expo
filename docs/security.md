# Security

**What this is.** The security model of an Exponential app built with `@exponentialcms/expo`: credentials on devices,
links, images, rich text, previews and logging; what the package does for you and what remains yours. **When to use
it.** Before you ship an app, and in every review of code that signs in, opens links or shows content.

Quick example, the three rules for apps:

```ts
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@exponentialcms/client';
import { secureStoreAuth } from '@exponentialcms/expo';

// 1. no API key in the app: anonymous, or the visitor's own OAuth token in the secure store
const appClient = createClient({ url: 'https://www.example.com', auth: secureStoreAuth(SecureStore) });
// 2. links go through safeHref (the package does it) and your router decides what a path opens
// 3. https only: never an http:// site address in a release build
```

## What the package does for you

| Risk | What the package does |
|---|---|
| a `javascript:`, `data:` or custom-scheme link in editor content opening something on the device | every link passes `safeHref`: only `http:`, `https:`, `mailto:`, `tel:` and paths become pressable |
| an `onLink` that receives a different address than shown | the address passed to `onLink` is exactly the one checked |
| an image address with another scheme | `imageSource` returns `null` unless the address is `http(s):` (paths get your `siteUrl`) |
| a protocol-relative image address (`//other-host`) | refused (`null`) |
| HTML in rich text running scripts | the rich text becomes native `Text` and `View`; no HTML is ever interpreted, no `WebView` |
| a token kept in plain storage | `secureStoreAuth` reads and writes only through the store you pass (`expo-secure-store`: Keychain / Keystore) |

## What remains yours

### Credentials

- **No personal API key in an app.** App bundles can be unpacked. Use anonymous reads or the visitor's OAuth token.
  A public read key is the only key that may ship (read-only, limited siteaccesses, own rate limit).
- Keep refresh tokens in the secure store too, never in AsyncStorage.
- On sign-out, delete tokens **and** cached answers of signed-in queries.

### Links

- `onLink` receives paths of the site (`/about`) as well as absolute addresses. Route paths inside the app; send
  absolute `https:` links to the browser. Do not pass every address to `Linking.openURL` without thought: `tel:` and
  `mailto:` open other apps.
- Links resolved with `resolveLink` are checked by `safeHref` after resolving, so a resolver cannot introduce
  `javascript:` either.

### Previews

A preview token reads an unpublished draft. Deliver it only to editors (a signed deep link from your admin tool),
never cache previewed answers, and drop the token when the screen closes. See
[previews-and-deep-links.md](previews-and-deep-links.md).

### Transport

Use `https:` site addresses. iOS blocks plain `http:` by default (App Transport Security); keep it that way in release
builds.

### Logging

Do not log request headers (they hold the token) or mutation variables (editors' content, maybe personal data). Log
`kind`, `status`, `requestId` and error codes.

## Reporting a vulnerability

Report security problems privately to the maintainers (see the repository's security policy, or info@se7enx.com), not
in a public issue.
