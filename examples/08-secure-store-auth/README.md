# 08: Sign-in with the secure store

**Shows:** `secureStoreAuth()` with its `key` and `refresh` arguments, `setToken()`, `signOut()`, and `SecureStore`.

```bash
npm run build && npm run examples -- 08
```

- The token is read from the store before **every** request, so a token stored by another part of the app is used at
  once.
- No stored token: requests are anonymous (no `Authorization` header).
- On a 401 the client calls `refresh()` once; return `true` after storing a new token and the request is sent again.
- Store a visitor's **OAuth token** only. Never a personal API key: an app's bundle and storage can be read.

See [docs/authentication.md](../../docs/authentication.md).
