# Rendering: apps, web, SSR and static export

**What this is.** Where the code of an Expo app runs and what that means for `@exponentialcms/expo`: on the device
(the usual case), in a web build, server-rendered or statically exported by Expo Router, and why the edge does not
apply. **When to use it.** Planning an app that also ships to the web, or using Expo Router's server features.

Quick example, the same rich text on a phone and in Expo web, by passing the right components:

```tsx
import { Text, View } from 'react-native'; // React Native Web provides these on the web
import { createNativeRichText } from '@exponentialcms/expo';

export const RichText = createNativeRichText({ Text, View });
```

## Where the code runs

| Target | Queries run | Credentials | Notes |
|---|---|---|---|
| iOS / Android app | on the device | none, or the visitor's OAuth token (`secureStoreAuth`) | the usual case |
| Expo web (single page) | in the browser | as in any browser: no keys; CORS must allow the web origin | the secure store has no web implementation |
| Expo Router static export (`output: "static"`) | at build time, in Node, then in the browser | build: a key in the build environment only | pages contain the content as built |
| Expo Router server output (`output: "server"`, API routes) | on your server | server-side keys allowed in the server's environment | use `@exponentialcms/node` patterns for the server routes |
| edge runtimes | not a target of this package | | use `@exponentialcms/edge` for an edge API in front of the app |

## On the device

There is no server rendering: the app asks the site when a screen opens. Keep it fast with persisted queries,
a device cache ([offline.md](offline.md)) and small image aliases ([images.md](images.md)).

## Expo web

- Pass React Native Web's `Text` and `View` (Expo maps `react-native` to it on the web). The rich text then renders as
  `div` and `span` elements; the package itself builds no HTML.
- The site must allow the web origin in CORS (`rest.ini [CorsSettings] AllowedOrigins[]`) and expose the headers you
  read; see [exponential-background.md](exponential-background.md#cors-for-browsers-on-another-host).
- `expo-secure-store` has no web implementation: pass another `SecureStore` on the web, or keep the token in an
  `HttpOnly` cookie of a server you control.

## Static export

At build time a page's data is fetched in Node and written into the page. The same rules as any static site apply:
build with a key that sees what visitors see, and rebuild when content changes (a webhook of the site triggering your
build). The rich text component renders the same in the build as on the device.

## Server output and API routes

Expo Router's API routes (`app/api/*+api.ts`) receive Web `Request` objects. The helpers of `@exponentialcms/client`
(`createWebhookReceiver`, `createPreviewHandler`) work there as in any Web-request framework.

```ts
// app/api/revalidate+api.ts
import { createWebhookReceiver, webhookResponse } from '@exponentialcms/client';

const receive = createWebhookReceiver({
  secret: process.env['EXPONENTIAL_WEBHOOK_SECRET'] ?? 'set-me',
  invalidate: async (tags) => {
    // tell your app's devices, for example through push notifications, that these tags changed
    console.log('changed:', tags);
  },
});

export async function POST(incoming: Request): Promise<Response> {
  return webhookResponse(await receive(incoming));
}
```
