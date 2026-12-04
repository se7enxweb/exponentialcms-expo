# 07: Image sources

**Shows:** `imageSource()` and `ImageVariations`.

```bash
npm run build && npm run examples -- 07
```

| Stored address | `imageSource(image, alias, siteUrl)` |
|---|---|
| `/var/...` (a path of the site) | `siteUrl` + path; `null` without `siteUrl` |
| `https://...` or `http://...` | as it is |
| `//host/...`, `javascript:`, `data:`, anything else | `null` |
| `null` or missing alias | `null` |

`width` and `height` are added when the server sent a non-zero number. React Native's `Image` needs a size for
network images: when they are missing, give the `Image` a style with a width and an `aspectRatio`. See
[docs/images.md](../../docs/images.md).
