# 02: Every rich text element

Renders a document with headings, emphasis, line breaks, both kinds of list, a table, a literal and a custom block,
and checks what each became.

**Shows:** `createNativeRichText()` and its element mapping (see [docs/rich-text.md](../../docs/rich-text.md)).

```bash
npm run build && npm run examples -- 02
```

| Stored element | Rendered as |
|---|---|
| `<paragraph>` | `Text` with the `paragraph` style |
| `<header>` at level n | `Text` with `heading<n>` style and `accessibilityRole="header"` |
| `<strong>`, `<emphasize>` | nested `Text` with `strong` / `emphasis` style |
| `<line>` | a `\n` in the text |
| `<ul>` / `<ol>` | a `View`; each item a row: bullet `Text` (`• ` or `1. `) and a body `View` |
| `<table>` | a `View`; each row a `View` with `flexDirection: 'row'`; each cell a `View` with `flex: colspan` |
| `<literal>` | one `Text` with the `literal` style (monospace) |
| `<custom name="x">` (block) | a `View` with the style `custom:x` |
