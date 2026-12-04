// Every element of the rich text and what it becomes: Text, View rows, bullets, numbers, tables, literals.
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { createNativeRichText } from '@exponentialcms/expo';
import { show } from '../_mock/site.js';
import { Text, View, hosts, render, textOf, unmount } from '../_mock/native.js';

const RichText = createNativeRichText({ Text, View });
const xml = `<section>
  <section><header>Level one</header><section><header>Level two</header></section></section>
  <paragraph>Plain, <strong>strong</strong>, <emphasize>emphasized</emphasize>,<line>a line break</line></paragraph>
  <ul><li><paragraph>Apples</paragraph></li><li><paragraph>Pears</paragraph></li></ul>
  <ol><li><paragraph>First</paragraph></li><li><paragraph>Second</paragraph></li></ol>
  <table><tr><td><paragraph>A1</paragraph></td><td><paragraph>B1</paragraph></td></tr></table>
  <literal class="code">npm run build</literal>
  <custom name="factbox"><paragraph>Inside a custom block</paragraph></custom>
</section>`;
const renderer = await render(createElement(RichText, { xml }));
show(textOf(renderer));

const headings = hosts(renderer, 'Text').filter((t) => t.props['accessibilityRole'] === 'header');
assert.deepEqual(headings.map((h) => h.props['style']), [{ fontSize: 28, fontWeight: 'bold' }, { fontSize: 24, fontWeight: 'bold' }]);
const text = textOf(renderer);
assert.match(text, /• Apples• Pears/);
assert.match(text, /1\. First2\. Second/);
assert.match(text, /A1B1/);
assert.ok(hosts(renderer, 'Text').some((t) => (t.props['style'] as { fontFamily?: string } | undefined)?.fontFamily === 'monospace'));
// a list item is a row: the bullet Text, then the body View beside it
assert.ok(hosts(renderer, 'View').some((v) => (v.props['style'] as { flexDirection?: string } | undefined)?.flexDirection === 'row'));
// a custom block is a View whose style key is custom:<name> (no default style)
assert.match(text, /Inside a custom block/);
await unmount(renderer);
