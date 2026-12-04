# Offline reading (deep dive)

**What this is.** How to keep an Exponential app useful without a connection: the read-through pattern, what to
store, how to keep it fresh, and what must never be stored. The package itself keeps nothing; this page is the
recommended recipe, run in [example 09](../examples/09-offline-cache/). **When to use it.** Apps used on the move.

Quick example:

```ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ExponentialError, type TypedDocument } from '@exponentialcms/client';

export async function readThrough<T>(key: string, document: TypedDocument<T>): Promise<{ data: T; stale: boolean }> {
  try {
    const data = await client.request(document);
    await AsyncStorage.setItem(key, JSON.stringify(data));
    return { data, stale: false };
  } catch (error) {
    const offline = error instanceof ExponentialError && (error.kind === 'network' || error.kind === 'timeout');
    const stored = offline ? await AsyncStorage.getItem(key) : null;
    if (stored === null) throw error;
    return { data: JSON.parse(stored) as T, stale: true };
  }
}
```

## The rules

| Rule | Why |
|---|---|
| fall back only on `network` and `timeout` | a `FORBIDDEN` or a `null` node is a real answer; old data must not hide it |
| key by query and variables | two articles must not share an entry |
| store anonymous answers freely; signed-in answers only until sign-out | AsyncStorage is not encrypted; clear it in `signOut` |
| never store preview (draft) answers | drafts must not outlive the preview |
| show that data is old | `stale: true` lets the screen say "from your last visit" |
| bound the size | evict old entries; a list of keys with times is enough |

## Freshness

Show the stored copy at once, ask the site in the background, and replace the copy when the answer arrives ("stale
while revalidate"). Refetch when the app returns to the foreground (`AppState` becomes `active`). Content that must be
fresh to the second needs a subscription ([subscriptions.md](subscriptions.md)).

## Rich text and images offline

Store the XML (or the parsed document as JSON: the tree of `parseRichText` is plain data). Images are cached by the
platform per URL only while space lasts; for guaranteed offline images, download them with `expo-file-system` and
point `Image` at the local file.

## Writing offline

Mutations (comments, forms, edits) cannot run offline. Queue them yourself and send them when online, and remember
that a mutation is never retried automatically: give each queued item an id so you can tell whether it already ran
(for example a `remoteId` on `createContent`, which the server refuses a second time).
