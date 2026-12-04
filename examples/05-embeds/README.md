# 05: Embedded objects

**Shows:** the `embed` option of `createNativeRichText()` and `EmbedAttributes` of `@exponentialcms/richtext`.

```bash
npm run build && npm run examples -- 05
```

`embed(attributes, inline)` is called for every `<embed>` (block, `inline: false`) and `<embed-inline>`
(`inline: true`). It gets the parsed attributes (`objectId`, `nodeId`, `size`, `align` ...) and returns any React
node. Without `embed`, embedded objects render nothing. The rich text holds only the id: fetch the object yourself,
ideally in the same query as the page.
