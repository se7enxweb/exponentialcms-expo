# Previews and deep links (deep dive)

**What this is.** How editors can see a draft in the app before it is published: preview tokens, a deep link that
carries one, the `preview(token:)` query, and the rules that keep drafts private. The package has no preview helper of
its own; this page shows how the pieces of the SDK fit in an app. **When to use it.** An editorial team that wants to
check articles on a phone before publishing.

Quick example, a screen that shows a draft when it is opened with a token:

```tsx
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@exponentialcms/react';

export default function PreviewScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const { data, error } = useQuery<{ preview: { name: string } | null }>(
    'query ($token: String!) { preview(token: $token) { name } }',
    { token: token ?? '' },
    { skip: !token },
  );
  if (error || !data?.preview) return <Text>This preview has expired.</Text>;
  return <Text accessibilityRole="header">{data.preview.name}</Text>;
}
```

## The flow

1. An editor (or your editorial tool) creates a token for a draft version: the mutation
   `createPreviewToken(id, version, language, ttl)`, for example with `@exponentialcms/write`. It needs the editor's
   rights; the token itself needs none. Default lifetime 3600 seconds.
2. Your tool sends the editor a deep link: `https://app.example.com/preview?token=<token>` (a universal / app link),
   which opens the app's preview screen.
3. The screen reads the draft with `preview(token:)`. The query works anonymously: the token is the permission.
4. The token expires; the screen then shows "expired" (`preview` is `null`, or a `FORBIDDEN` error).

## Deep links

| Kind | Example | Notes |
|---|---|---|
| universal links (iOS) / app links (Android) | `https://app.example.com/preview?token=...` | the safest: only your app or your web site opens them |
| custom scheme | `myapp://preview?token=...` | any app can register the same scheme; avoid for tokens |

Expo Router maps `https://app.example.com/preview` to `app/preview.tsx` with the configured associated domains.

## Rules for drafts

- Never cache a previewed answer on the device, never in a shared cache.
- Never log the token; it reads the draft for its lifetime.
- Show clearly that the screen is a draft.
- Leaving the screen should drop the token from memory; do not store it.

## Links inside a draft

A draft's rich text links to published content by node id like any article: the same `resolveLink` works. Do not
carry the preview token into linked screens: they show published content.
