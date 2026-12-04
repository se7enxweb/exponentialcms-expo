# Errors and retries

**What this is.** What can fail in an app that uses `@exponentialcms/expo`, what the package itself throws (almost
nothing), the client's errors and retries as they show up on a phone, and how to present them. **When to use it.**
Writing loading and error states, and deciding timeouts for mobile networks.

Quick example, an error state by the client's error kind:

```tsx
import { Text } from 'react-native';
import { ExponentialError, ExponentialGraphQLError } from '@exponentialcms/client';

export function ErrorText({ error }: { error: unknown }) {
  if (error instanceof ExponentialGraphQLError && error.hasCode('FORBIDDEN')) return <Text>Please sign in.</Text>;
  if (error instanceof ExponentialError && (error.kind === 'network' || error.kind === 'timeout')) return <Text>You are offline.</Text>;
  return <Text>Something went wrong.</Text>;
}
```

## What the package throws

| Function | Throws | When |
|---|---|---|
| `createNativeRichText` | nothing | it only stores the options |
| the rich text component | `XmlParseError` (of `@exponentialcms/richtext`) while rendering | the `xml` prop is not well-formed XML (an unclosed tag, mismatched end tags, a DTD, nesting deeper than 256 elements); also any error of your `embed`, `resolveLink`, `Text` or `View` |
| `imageSource` | nothing | anything unusable gives `null` |
| `secureStoreAuth` | what your store throws | `getItemAsync` failing makes the request fail with that error; `setToken`/`signOut` reject with the store's error |

Stored rich text from Exponential is well-formed, so `XmlParseError` points at a field that was not `ezxmltext`, a
truncated answer, or XML built by hand. An exception while rendering unmounts the screen unless an error boundary
catches it. Either wrap the rich text in an error boundary, or parse it yourself and pass `document`:

```tsx
import { Text, View } from 'react-native';
import { parseRichText, XmlParseError, type RichTextDocument } from '@exponentialcms/richtext';
import { createNativeRichText } from '@exponentialcms/expo';

const RichText = createNativeRichText({ Text, View });

export function SafeBody({ xml }: { xml: string | null }) {
  let document: RichTextDocument;
  try {
    document = parseRichText(xml);
  } catch (error) {
    if (error instanceof XmlParseError) return <Text>This text cannot be shown.</Text>;
    throw error;
  }
  return <RichText document={document} />;
}
```

## The client's errors

Requests fail through `@exponentialcms/client`. Every failure is an `ExponentialError` with a `kind`:

| `kind` | Typical cause in an app | Show |
|---|---|---|
| `network` | no connection, airplane mode, captive portal | an offline notice and the stored copy ([offline.md](offline.md)) |
| `timeout` | a stalled mobile connection | same as `network` |
| `graphql` | `FORBIDDEN` (sign in), `NOT_FOUND` (mutation on missing content), `VALIDATION` (app older than the site's classes) | by code |
| `http` | a proxy error page, maintenance | "try again later" |
| `rate-limited` | many requests, or many visitors behind one carrier NAT | "try again in a minute"; consider a public read key |
| `shield-challenge` | the site's request shield wants a browser check | ask the site to exempt `/api/**` |
| `aborted` | your signal (a screen that closed) | nothing |
| `invalid-response` | the URL hits a login page or a captive portal, not the API | "check your connection" |

A query whose content the visitor may not read does not fail: the field is `null`. Show "not found" for `null`.

## Retries

The client retries queries by itself on network errors, timeouts, 502, 503, 504 and short rate limits (3 attempts,
full-jitter backoff from 250 ms); mutations never, unless you ask. On a phone:

- lower `timeoutMs` to 10 to 15 seconds: a stalled request should fall back to cached content quickly;
- keep retries for queries; a retry costs little;
- never set `retryMutations` for uploads or `createContent`: a timed-out mutation may have run.

```ts
import { createClient } from '@exponentialcms/client';

const mobileClient = createClient({ url: 'https://www.example.com', timeoutMs: 12_000, retry: { attempts: 3, baseDelayMs: 300 } });
```

## A 401

With `secureStoreAuth(store, key, refresh)`, a 401 calls `refresh` once and repeats the request. Without `refresh`, or
when it returns `false`, the 401 reaches your code as an `ExponentialGraphQLError` or `ExponentialHttpError` with
`status` 401: sign the visitor out (`auth.signOut()`) and show the sign-in screen.

## Report what matters

Log `kind`, `status`, `requestId` and `codes` to your crash reporter, never the variables (they may hold personal
data) or headers (they hold the token). The site's administrators find the request by `requestId`.
