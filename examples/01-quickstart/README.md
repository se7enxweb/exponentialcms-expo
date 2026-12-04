# 01: Quick start

A client asks the mock site for an article; the screen shows its name, its image (through `imageSource`) and its rich
text body (through `createNativeRichText`).

**Shows:** `createNativeRichText()`, `imageSource()`, together with `createClient()` and `gql` of
`@exponentialcms/client`.

```bash
npm run build && npm run examples -- 01
```

In an app, import `Text`, `View` and `Image` from `react-native` instead of `../_mock/native.js`, drop the `fetch`
option, and run the query with `useQuery` of `@exponentialcms/react` inside a component.
