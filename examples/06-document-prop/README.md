# 06: `xml` or `document`

**Shows:** `NativeRichTextProps`: the `xml` prop, the `document` prop (a tree of `parseRichText`), and empty input.

```bash
npm run build && npm run examples -- 06
```

Parsing is cheap but not free (about 0.3 ms for a short article). In long lists (`FlatList`), parse each body once
when the answer arrives and pass `document`, so scrolling re-renders without parsing again. `document` wins when both
are given. `null`, `undefined` and `''` render an empty `View`.

Malformed XML makes `parseRichText` throw `XmlParseError`, and the component throws while rendering. Parse yourself in
a `try` and pass `document`, or wrap the component in an error boundary
([docs/errors-and-retries.md](../../docs/errors-and-retries.md)).
