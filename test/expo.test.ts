import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement, type ReactNode } from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { createNativeRichText, imageSource, secureStoreAuth } from '../src/index.js';

// stand-ins of react-native's Text and View: host elements the test renderer shows by name
const Text = (props: { children?: ReactNode; onPress?: (() => void) | undefined; style?: Record<string, unknown> | undefined }) =>
  createElement('Text', props, props.children);
const View = (props: { children?: ReactNode; style?: Record<string, unknown> | undefined }) => createElement('View', props, props.children);

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

test('rich text with native components, links through onLink, no unsafe address', async () => {
  const opened: string[] = [];
  const RichText = createNativeRichText({ Text, View, onLink: (href) => void opened.push(href), resolveLink: (l) => (l.nodeId ? `https://example.com/node/${l.nodeId}` : undefined) });
  let renderer: TestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    renderer = TestRenderer.create(createElement(RichText, {
      xml: '<section><section><header>Title</header><paragraph>A <strong>b</strong> <link node_id="60">node</link> <link href="javascript:x()">bad</link></paragraph><ul><li><paragraph>One</paragraph></li></ul></section></section>',
    }));
  });
  const tree = renderer?.toJSON();
  const json = JSON.stringify(tree);
  assert.match(json, /"type":"Text","props":\{"style":\{"fontSize":28,"fontWeight":"bold"\},"accessibilityRole":"header"\},"children":\["Title"\]/);
  assert.match(json, /"fontWeight":"bold"\}\},"children":\["b"\]/);
  assert.doesNotMatch(json, /javascript/);
  assert.match(json, /"• "/);
  const link = renderer?.root.findAll((n) => (n.type as unknown) === 'Text' && typeof n.props['onPress'] === 'function')[0];
  await act(async () => link?.props.onPress());
  assert.deepEqual(opened, ['https://example.com/node/60']);
  await act(async () => renderer?.unmount());
});

test('a list item is a row with its bullet beside the text, a link keeps its anchor', async () => {
  const opened: string[] = [];
  const RichText = createNativeRichText({ Text, View, onLink: (href) => void opened.push(href) });
  let renderer: TestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    renderer = TestRenderer.create(createElement(RichText, {
      xml: '<section><ol><li><paragraph>One</paragraph></li></ol><paragraph><link href="https://example.com/a" anchor_name="part">a</link> <link href="https://example.com/b#own" anchor_name="part">b</link></paragraph></section>',
    }));
  });
  const item = renderer?.root.findAll((n) => (n.type as unknown) === 'View' && (n.props['style'] as { flexDirection?: string } | undefined)?.flexDirection === 'row')[0];
  assert.ok(item, 'the item is a row');
  const parts = item.children.filter((c): c is TestRenderer.ReactTestInstance => typeof c !== 'string').map((c) => c.type as unknown);
  assert.deepEqual(parts.slice(0, 2), [Text, View], 'the bullet, then the body beside it');
  for (const link of renderer?.root.findAll((n) => (n.type as unknown) === 'Text' && typeof n.props['onPress'] === 'function') ?? []) {
    await act(async () => link.props.onPress());
  }
  assert.deepEqual(opened, ['https://example.com/a#part', 'https://example.com/b#own']);
  await act(async () => renderer?.unmount());
});

test('image sources and the secure store', async () => {
  const image = { variations: [{ alias: 'small', url: '/var/a.jpg', width: 300, height: 200 }, { alias: 'bad', url: 'javascript:x', width: 1, height: 1 }] };
  assert.deepEqual(imageSource(image, 'small', 'https://example.com/'), { uri: 'https://example.com/var/a.jpg', width: 300, height: 200 });
  assert.equal(imageSource(image, 'small'), null, 'a path needs the site address');
  assert.equal(imageSource(image, 'bad', 'https://example.com'), null);
  const data = new Map<string, string>();
  const store = { getItemAsync: async (k: string) => data.get(k) ?? null, setItemAsync: async (k: string, v: string) => void data.set(k, v), deleteItemAsync: async (k: string) => void data.delete(k) };
  const auth = secureStoreAuth(store);
  assert.deepEqual(await auth.headers(), {});
  await auth.setToken('tok');
  assert.deepEqual(await auth.headers(), { Authorization: 'Bearer tok' });
  await auth.signOut();
  assert.deepEqual(await auth.headers(), {});
});
