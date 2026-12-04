# 09: Offline reading (a recipe)

**Shows:** a read-through cache around `client.request()` that serves the last stored answer when the site cannot be
reached. The package has no offline cache of its own; this is the pattern the docs recommend
([docs/offline.md](../../docs/offline.md)).

```bash
npm run build && npm run examples -- 09
```

- Only `network` and `timeout` errors fall back to the stored copy. A GraphQL error (`FORBIDDEN`, `NOT_FOUND`) is a
  real answer and is shown, not hidden by old data.
- Store answers of anonymous queries only, or clear the store on `signOut()`: AsyncStorage is not encrypted.
- Show the visitor that the content is from before (`stale: true`).
