# Caching

**What this is.** What caches exist between an app and Exponential, what this package caches (nothing), and how to
cache answers on the device and keep them fresh. **When to use it.** An app that should open fast, use little data,
and work on a train.

Quick example, the cheapest request an app can make: a persisted query, answered from the server's cache.

```ts
const result = await client.persisted<{ children: { nodes: { name: string }[] } }>('app-home', { limit: 20 });
console.log(result.cacheState); // 'HIT' when the server's response cache answered
```

## The caches

| Cache | Where | Who controls it |
|---|---|---|
| the server's response cache | the Exponential host, for persisted queries | the server; expired on every publish |
| a CDN in front of the API | optional | the site's operators |
| `useQuery`'s state | memory of a mounted component | `@exponentialcms/react` |
| a device cache | AsyncStorage, SQLite, MMKV | your app ([offline.md](offline.md)) |
| the image cache | React Native's `Image` (or `expo-image`) | the platform |

**This package caches nothing.** `createNativeRichText`, `imageSource` and `secureStoreAuth` keep no state between
calls except what you pass in.

## Persisted queries in an app

An app ships with fixed queries, which makes it the ideal user of persisted queries:

1. Keep each query in a `.graphql` file in the app's repository.
2. Store them on the site with `./console exp:graphql:persist queries/ --apply` before the app version that uses
   them is released.
3. Call them with `client.persisted('<name>', variables)`.

Anonymous `GET`s of persisted queries are answered in about a millisecond, before the CMS starts. Keep old names
working on the server as long as old app versions are installed: an app store release cannot be withdrawn from
every phone.

## Keeping a device cache fresh

An app cannot receive webhooks. Choose by how fresh content must be:

| Need | Approach |
|---|---|
| fresh when opened | read through: show the stored copy at once, ask the site, replace it ([offline.md](offline.md)) |
| fresh while open | refetch on focus (`AppState` change to `active`) |
| fresh to the second | a subscription (needs a signed-in visitor and a streaming fetch: [subscriptions.md](subscriptions.md)) |
| fresh without the app open | a push notification from a server that receives the site's webhooks |

Cache tags (`ClientResult.cacheTags`) and `tagsForEvent()` of the client work on a device too: tag stored answers and
drop the matching ones when a subscription event arrives.

## Images

The server makes every image alias once; React Native's `Image` caches downloads per URL. Ask for the alias that fits
the screen (a `small` alias for lists, `large` for detail), not the original.
