# 04: Styles

**Shows:** the `styles` option of `createNativeRichText()` and the `NativeStyle` type.

```bash
npm run build && npm run examples -- 04
```

A style you give **replaces** the default of that element; it is not merged. The keys are `paragraph`,
`heading1` to `heading6`, `strong`, `emphasis`, `link`, `list`, `listItem`, `bullet`, `listItemBody`, `literal`,
`table`, `row`, `cell` and `custom:<name>`. Rows and cells are the exception: their layout (`flexDirection: 'row'`,
`flex: colspan`) is kept and your style is merged into it. See [docs/rich-text.md](../../docs/rich-text.md#styles).
