// The props: xml, or a document parsed once with parseRichText; empty input renders an empty View.
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { parseRichText, XmlParseError } from '@exponentialcms/richtext';
import { createNativeRichText, type NativeRichTextProps } from '@exponentialcms/expo';
import { show } from '../_mock/site.js';
import { Text, View, render, textOf, unmount } from '../_mock/native.js';

const RichText = createNativeRichText({ Text, View });
const xml = '<section><paragraph>Parsed once, rendered twice.</paragraph></section>';

// parse once (for example when the answer arrives), render as often as needed
const document = parseRichText(xml);
const props: NativeRichTextProps = { document };
const a = await render(createElement(RichText, props));
const b = await render(createElement(RichText, { xml }));
show(textOf(a));
assert.equal(textOf(a), textOf(b));
await unmount(a);
await unmount(b);

// document wins over xml
const both = await render(createElement(RichText, { document, xml: '<section><paragraph>ignored</paragraph></section>' }));
assert.equal(textOf(both), 'Parsed once, rendered twice.');
await unmount(both);

// nothing to show: an empty View, no error
for (const empty of [{ xml: null }, { xml: '' }, {}] as NativeRichTextProps[]) {
  const r = await render(createElement(RichText, empty));
  assert.equal(textOf(r), '');
  assert.equal(r.toJSON() && !Array.isArray(r.toJSON()) ? (r.toJSON() as { type: string }).type : '', 'View');
  await unmount(r);
}

// malformed XML throws XmlParseError: parse it yourself (or use an error boundary) so a bad field cannot unmount the screen
assert.throws(() => parseRichText('<section><paragraph>unclosed</section>'), XmlParseError);
