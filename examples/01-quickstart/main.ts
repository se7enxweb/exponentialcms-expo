// The 30-second start: a client, a query, the rich text body rendered with native components.
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { createClient, gql } from '@exponentialcms/client';
import { createNativeRichText, imageSource } from '@exponentialcms/expo';
import { mockSite, show } from '../_mock/site.js';
import { Image, Text, View, hosts, render, textOf, unmount } from '../_mock/native.js';

const site = mockSite({
  operations: {
    Article: () => ({
      data: {
        node: {
          name: 'Ten minutes of mobility',
          image: { alt: 'Stretching', variations: [{ alias: 'small', url: '/var/site/storage/images/mobility-small.jpg', width: 300, height: 200 }] },
          body: { xml: '<section><paragraph>Start with your <strong>shoulders</strong>.</paragraph></section>' },
        },
      },
    }),
  },
});
// In an app: createClient({ url: 'https://www.example.com', siteaccess: 'site' }) with no fetch option.
const client = createClient({ url: 'https://www.example.com', siteaccess: 'site', fetch: site.fetch });
const RichText = createNativeRichText({ Text, View });

interface ArticleData {
  node: {
    name: string;
    image: { alt: string | null; variations: { alias: string; url: string | null; width: number | null; height: number | null }[] };
    body: { xml: string };
  } | null;
}
const Article = gql<ArticleData, { alias: string }>`
  query Article($alias: String) {
    node(urlAlias: $alias) {
      name
      ... on ng_article { image { alt variations(aliases: ["small"]) { alias url width height } } body { xml } }
    }
  }
`;

const { node } = await client.request(Article, { alias: 'fitness/ten-minutes-of-mobility' });
assert.ok(node);
const source = imageSource(node.image, 'small', 'https://www.example.com');
const screen = createElement(
  View,
  null,
  createElement(Text, { accessibilityRole: 'header' }, node.name),
  source ? createElement(Image, { source, accessibilityLabel: node.image.alt ?? '' }) : null,
  createElement(RichText, { xml: node.body.xml }),
);
const renderer = await render(screen);
show(textOf(renderer));
assert.equal(textOf(renderer), 'Ten minutes of mobilityStart with your shoulders.');
assert.equal(hosts(renderer, 'Image')[0]?.props['source'].uri, 'https://www.example.com/var/site/storage/images/mobility-small.jpg');
await unmount(renderer);
