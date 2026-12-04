# Authentication

**What this is.** How an app signs in to Exponential: anonymous reads, the visitor's OAuth token kept by
`secureStoreAuth`, refreshing it, signing out, and why an app never holds an API key. **When to use it.** Before an
app shows anything the role *Anonymous* may not read, and before it sends any mutation.

Quick example:

```ts
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@exponentialcms/client';
import { secureStoreAuth } from '@exponentialcms/expo';

const auth = secureStoreAuth(SecureStore);
const appClient = createClient({ url: 'https://www.example.com', siteaccess: 'site', auth });
await auth.setToken('the-access-token-from-your-sign-in-flow');
```

## The rule

**An app never carries a personal API key.** An app's bundle can be unpacked by anybody who installs it, and its
storage can be read on a rooted or jailbroken device. A key there is a key for everybody, with the policies of its
owner. An app reads in one of two ways:

| Visitor | Credential | Runs as |
|---|---|---|
| not signed in | none | the role *Anonymous* of the siteaccess |
| signed in | the visitor's own OAuth token, in the secure store | the visitor, with their own policies |

A **public read key** (read-only scope, limited to named siteaccesses, own rate limit) is the one key that may ship in
an app, because it is treated as public. Use it with `apiKey()` of the client only if anonymous reads hit the
per-address rate limit (many visitors behind one carrier NAT can).

## What `secureStoreAuth` does

| Moment | Behavior |
|---|---|
| before every request | reads the token with `store.getItemAsync(key)`; a token sends `Authorization: Bearer <token>`, none (or `''`) sends nothing |
| `setToken(token)` | `store.setItemAsync(key, token)` |
| `signOut()` | `store.deleteItemAsync(key)` |
| a 401 answer | the client calls `refresh()` once, if you gave one; `true` sends the request again with the token read anew |

Because the token is read before every request, a token stored by another part of the app (a sign-in screen, a
background refresh) is used by the next request at once. There is no in-memory copy to get out of sync.

## Getting the token: the OAuth flow

The package does not run the sign-in flow. Use the site's OAuth authorization code flow with PKCE, for example with
`expo-auth-session`, then store the access token:

```ts
declare function signInWithOAuth(): Promise<{ accessToken: string; refreshToken: string } | null>;

const result = await signInWithOAuth();
if (result) {
  await auth.setToken(result.accessToken);
}
```

Keep the refresh token in the secure store too, under another key, and use it in `refresh`.

## Refreshing after a 401

```ts
import * as SecureStore from 'expo-secure-store';
import { secureStoreAuth } from '@exponentialcms/expo';

declare function exchangeRefreshToken(refreshToken: string): Promise<string | null>;

let pending: Promise<boolean> | undefined;
const memberAuth = secureStoreAuth(SecureStore, 'exponential.token', () => {
  // several requests may hit a 401 at once: refresh only once
  pending ??= (async () => {
    const refreshToken = await SecureStore.getItemAsync('exponential.refresh');
    const access = refreshToken ? await exchangeRefreshToken(refreshToken) : null;
    if (!access) return false;
    await SecureStore.setItemAsync('exponential.token', access);
    return true;
  })().finally(() => {
    pending = undefined;
  });
  return pending;
});
```

`refresh` is called at most once per request. If it returns `false`, or the retried request is refused again, the
client throws the 401 error: send the visitor to the sign-in screen.

## Signing out

```ts
await auth.signOut();
```

Also delete whatever else you stored for the visitor (the refresh token, cached answers of signed-in queries: see
[offline.md](offline.md)).

## Several sites

One key per site:

```ts
import * as SecureStore from 'expo-secure-store';
import { secureStoreAuth } from '@exponentialcms/expo';

const blogAuth = secureStoreAuth(SecureStore, 'blog.token');
const shopAuth = secureStoreAuth(SecureStore, 'shop.token');
```

## The secure store's limits

| Limit | Effect |
|---|---|
| Expo documents a size limit of about 2048 bytes per value | fine for access tokens; a very long JWT may not fit |
| no web implementation | on Expo web, pass another `SecureStore` (an `HttpOnly` cookie on your own server is safer than `localStorage`) |
| a stored value can become unreadable (a restored backup on another device, changed device security settings) | `getItemAsync` returns `null` or rejects: treat both as signed out and show the sign-in screen |

## What the server checks

A wrong or expired token is refused (401); it never silently becomes anonymous. Anonymous mutations and subscriptions
are refused by default. `{ currentUser { name signedInBy } }` tells you who a request runs as (`anonymous`, `token`).
More in [exponential-background.md](exponential-background.md#signing-in-anonymous-keys-tokens).
