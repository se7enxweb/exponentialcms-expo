# Subscriptions in an app (deep dive)

**What this is.** Live updates from Exponential in a React Native app: why the built-in `fetch` cannot do it, using
`expo/fetch`, signing in, the app's lifecycle, and limits. **When to use it.** Live dashboards, editorial apps, or
screens that must update while open.

Quick example:

```ts
import { fetch as expoFetch } from 'expo/fetch';
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@exponentialcms/client';
import { secureStoreAuth } from '@exponentialcms/expo';

const live = createClient({ url: 'https://www.example.com', auth: secureStoreAuth(SecureStore), fetch: expoFetch });
const controller = new AbortController();
for await (const event of live.subscribe<{ contentPublished: { objectId: number } }>(
  'subscription { contentPublished(classes: ["ng_article"]) { objectId } }',
  undefined,
  { signal: controller.signal },
)) {
  console.log('published', event.data.contentPublished.objectId);
}
```

## Why `expo/fetch`

`client.subscribe()` reads the answer as a stream of Server-Sent Events. React Native's built-in `fetch` waits for the
whole body before it returns, so a stream never yields. Expo SDK 52+ ships `expo/fetch`, which streams. Pass it as
the client's `fetch` for the subscription client (it works for ordinary queries too).

## Requirements on the server side

- Anonymous subscriptions are off by default: the visitor must be signed in (`secureStoreAuth` with a token).
- At most 5 open streams per user and 10 per IP address by default: open one per app, not one per component.
- Every event is checked against the visitor's policies when it happens.

## The app's lifecycle

| Moment | Do |
|---|---|
| the screen opens | start the subscription with an `AbortController` |
| the screen closes | `controller.abort()`; the loop ends without an error |
| the app goes to the background | abort; iOS and Android suspend network activity anyway |
| the app returns | start again with `lastEventId` of the last event you handled, so nothing in between is lost |

The client reopens the stream by itself when the server ends it (every 280 seconds by default), with `Last-Event-ID`.

## When not to use it

For "something changed, refresh when you can", polling on focus is simpler and cheaper. For updates while the app is
closed, use push notifications from a server that receives the site's webhooks.
