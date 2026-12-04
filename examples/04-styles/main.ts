// Styles by element: replace a default, add one the package has none for.
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { createNativeRichText, type NativeStyle } from '@exponentialcms/expo';
import { show } from '../_mock/site.js';
import { Text, View, hosts, render, unmount } from '../_mock/native.js';

const brand: Record<string, NativeStyle> = {
  paragraph: { fontSize: 16, lineHeight: 24, marginBottom: 12 },
  heading1: { fontSize: 32, fontWeight: '800', color: '#0b3d2e' },
  strong: { fontWeight: '700', color: '#0b3d2e' },
  'custom:factbox': { backgroundColor: '#eef6f1', padding: 12 },
};
const RichText = createNativeRichText({ Text, View, styles: brand });
const renderer = await render(createElement(RichText, {
  xml: '<section><section><header>Title</header></section><paragraph>Body <strong>bold</strong></paragraph><custom name="factbox"><paragraph>Fact</paragraph></custom></section>',
}));
const styles = hosts(renderer, 'Text').map((t) => t.props['style']);
show(styles);
assert.deepEqual(styles[0], brand['heading1']);       // replaces the default heading1 style
assert.deepEqual(styles[1], brand['paragraph']);      // the package has no default paragraph style
assert.deepEqual(styles[2], brand['strong']);         // replaces { fontWeight: 'bold' }
assert.ok(hosts(renderer, 'View').some((v) => v.props['style'] === brand['custom:factbox']));
await unmount(renderer);
