# FAQ

**What this is.** Short answers to common questions about `@exponentialcms/expo`. **When to use it.** Before opening
an issue.

Quick example: *Does it work without Expo?* Yes, in any React Native app:

```tsx
import { Text, View } from 'react-native';
import { createNativeRichText } from '@exponentialcms/expo';

export const RichText = createNativeRichText({ Text, View });
```

**Where is `useQuery`?** In `@exponentialcms/react`; it needs no DOM and works in React Native.

**Does it use a WebView for rich text?** No. Rich text becomes native `Text` and `View`; no HTML is interpreted.

**Can I use my own text components (themed, styled)?** Yes: pass them as `Text` and `View`. They need to accept
`style`, `children`, and for `Text` also `onPress` and `accessibilityRole`.

**Why are my `myapp://` links not pressable?** Links pass `safeHref`, which allows `http`, `https`, `mailto`, `tel` and
paths only. Resolve links into the site to paths and route them in `onLink`.

**Can I put an API key in the app?** No, only a public read key. Use anonymous reads or the visitor's OAuth token.

**Does it work offline?** The package keeps nothing. See [offline.md](offline.md) for the read-through pattern.

**Can I show drafts?** Yes, with a preview token and `preview(token:)`; see
[previews-and-deep-links.md](previews-and-deep-links.md).

**Does it work on the web?** With React Native Web's `Text` and `View`, yes. The secure store has no web
implementation: pass another store.

**Does it need a native build?** No native code of its own. `expo-secure-store` is part of Expo Go and every Expo
build.

**Which Exponential versions?** 6.0 and later, with the GraphQL API on.

**Is it free?** MIT, GNU LGPL v2.1 or later, or GNU GPL v2.0 or later, at your choice (see [LICENSING.md](../LICENSING.md)).
