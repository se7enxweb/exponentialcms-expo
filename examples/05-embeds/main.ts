// Embedded objects (images and other content placed in the text): your embed() renders them.
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { createNativeRichText } from '@exponentialcms/expo';
import { show } from '../_mock/site.js';
import { Image, Text, View, hosts, render, unmount } from '../_mock/native.js';

const seen: { objectId: number | undefined; inline: boolean }[] = [];
const RichText = createNativeRichText({
  Text,
  View,
  embed: (attributes, inline) => {
    seen.push({ objectId: attributes.objectId, inline });
    // in an app: fetch the object (or read it from the query's relations) and render it
    return createElement(Image, { source: { uri: `https://www.example.com/images/${attributes.objectId ?? 0}.jpg` } });
  },
});
const renderer = await render(createElement(RichText, {
  xml: '<section><embed object_id="312" size="medium"/><paragraph>Text with <embed-inline object_id="313"/> inside.</paragraph></section>',
}));
show(seen);
assert.deepEqual(seen, [{ objectId: 312, inline: false }, { objectId: 313, inline: true }]);
assert.equal(hosts(renderer, 'Image').length, 2);
await unmount(renderer);

// without embed(), embedded objects render nothing
const Bare = createNativeRichText({ Text, View });
const bare = await render(createElement(Bare, { xml: '<section><embed object_id="312"/></section>' }));
assert.equal(hosts(bare, 'Image').length, 0);
await unmount(bare);
