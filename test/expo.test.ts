import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement, type ReactNode } from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { createNativeImage, createNativeRichText, imageSource, secureStoreAuth, type NativeImageComponentProps } from '../src/index.js';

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

// a stand-in of react-native's Image: a host element the test renderer shows by name
const NativeImage = (props: NativeImageComponentProps) => createElement('Image', props);

test('createNativeImage: the alias as source with its size, a source list for srcSetAliases, alt as label', async () => {
  const ExpImage = createNativeImage({ Image: NativeImage, siteUrl: 'https://example.com/' });
  const image = {
    alt: 'Harbour',
    variations: [
      { alias: 'small', url: '/s.jpg', width: 300, height: 200 },
      { alias: 'large', url: 'https://cdn.example.com/l.jpg', width: 1200, height: 800 },
      { alias: 'evil', url: 'javascript:alert(1)', width: 900, height: 600 },
      { alias: 'odd', url: '/o.jpg', width: -5, height: 2.5 },
    ],
  };
  let renderer: TestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    renderer = TestRenderer.create(createElement(ExpImage, { image, alias: 'small', srcSetAliases: ['small', 'large', 'evil', 'odd'] }));
  });
  assert.deepEqual(renderer?.toJSON(), {
    type: 'Image',
    props: {
      source: [
        { uri: 'https://example.com/s.jpg', width: 300, height: 200 },
        { uri: 'https://cdn.example.com/l.jpg', width: 1200, height: 800 },
      ],
      style: { width: 300, height: 200 },
      alt: 'Harbour',
      accessible: true,
      accessibilityLabel: 'Harbour',
    },
    children: null,
  });
  await act(async () => {
    renderer?.update(createElement(ExpImage, { image: { ...image, alt: '' }, alias: 'large', style: { width: '100%' }, resizeMode: 'cover', testID: 'hero' }));
  });
  assert.deepEqual(renderer?.toJSON(), {
    type: 'Image',
    props: { source: { uri: 'https://cdn.example.com/l.jpg', width: 1200, height: 800 }, style: { aspectRatio: 1.5, width: '100%' }, alt: '', accessible: false, accessibilityLabel: undefined, resizeMode: 'cover', testID: 'hero' },
    children: null,
  });
  await act(async () => renderer?.unmount());
});

test('createNativeImage renders nothing for an unsafe, missing or unreachable alias; sizes only as positive integers', async () => {
  const image = { variations: [{ alias: 'bad', url: 'data:image/png;base64,AA', width: 1, height: 1 }, { alias: 'path', url: '/p.jpg', width: 0, height: 3.5 }, { alias: 'proto', url: '//evil.example/x.jpg', width: 1, height: 1 }] };
  const withoutSite = createNativeImage({ Image: NativeImage });
  const withSite = createNativeImage({ Image: NativeImage, siteUrl: 'https://example.com' });
  for (const [Component, alias] of [[withSite, 'bad'], [withSite, 'missing'], [withSite, 'proto'], [withoutSite, 'path']] as const) {
    let renderer: TestRenderer.ReactTestRenderer | undefined;
    await act(async () => {
      renderer = TestRenderer.create(createElement(Component, { image, alias }));
    });
    assert.equal(renderer?.toJSON(), null, alias);
    await act(async () => renderer?.unmount());
  }
  assert.deepEqual(imageSource(image, 'path', 'https://example.com'), { uri: 'https://example.com/p.jpg' }, 'no zero or fractional sizes');
  let renderer: TestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    renderer = TestRenderer.create(createElement(withSite, { image, alias: 'path', alt: 'Fallback' }));
  });
  assert.deepEqual(renderer?.toJSON(), { type: 'Image', props: { source: { uri: 'https://example.com/p.jpg' }, alt: 'Fallback', accessible: true, accessibilityLabel: 'Fallback' }, children: null });
  await act(async () => renderer?.unmount());
});
