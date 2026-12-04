// Links: onLink opens them, resolveLink turns links into the site into addresses or routes, unsafe ones never open.
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { createNativeRichText } from '@exponentialcms/expo';
import { show } from '../_mock/site.js';
import { Text, View, hosts, press, render, textOf, unmount } from '../_mock/native.js';

const xml = `<section><paragraph>
  <link href="https://example.com/a">absolute</link>
  <link node_id="60">into the site</link>
  <link href="https://example.com/b" anchor_name="part">with anchor</link>
  <link href="javascript:alert(1)">unsafe</link>
  <link object_id="99">unresolved object</link>
</paragraph></section>`;

const opened: string[] = [];
const routed: string[] = [];
const RichText = createNativeRichText({
  Text,
  View,
  // a path is a screen of the app (router.push in an app), anything else goes to the browser (Linking.openURL)
  onLink: (href) => void (href.startsWith('/') ? routed.push(href) : opened.push(href)),
  // links into the site: a route path for nodes; null: render as text; undefined: keep the stored href
  resolveLink: (link) => (link.nodeId ? `/content/${link.nodeId}` : link.objectId ? null : undefined),
});
const renderer = await render(createElement(RichText, { xml }));
const links = hosts(renderer, 'Text').filter((t) => t.props['accessibilityRole'] === 'link');
for (const link of links) await press(link);
show(opened, routed);
assert.deepEqual(opened, ['https://example.com/a', 'https://example.com/b#part']);
assert.deepEqual(routed, ['/content/60']);

// a custom scheme does not pass safeHref: only http, https, mailto, tel and paths do
const Scheme = createNativeRichText({ Text, View, onLink: (href) => void opened.push(href), resolveLink: () => 'myapp://content/60' });
const scheme = await render(createElement(Scheme, { xml: '<section><paragraph><link node_id="60">x</link></paragraph></section>' }));
assert.equal(hosts(scheme, 'Text').filter((t) => t.props['accessibilityRole'] === 'link').length, 0);
await unmount(scheme);
assert.match(textOf(renderer), /unsafe/); // still shown, as plain text
assert.match(textOf(renderer), /unresolved object/);
await unmount(renderer);

// without onLink every link is plain text
const Plain = createNativeRichText({ Text, View });
const plain = await render(createElement(Plain, { xml }));
assert.equal(hosts(plain, 'Text').filter((t) => t.props['accessibilityRole'] === 'link').length, 0);
await unmount(plain);
