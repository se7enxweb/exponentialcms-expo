// imageSource: an Image source for an alias, site paths made absolute, unsafe addresses refused.
import assert from 'node:assert/strict';
import { imageSource, type ImageVariations } from '@exponentialcms/expo';
import { show } from '../_mock/site.js';

const image: ImageVariations = {
  alt: 'The harbour',
  variations: [
    { alias: 'small', url: '/var/site/storage/images/harbour-small.jpg', width: 300, height: 200 },
    { alias: 'large', url: 'https://cdn.example.com/harbour-large.jpg', width: 1200, height: 800 },
    { alias: 'nosize', url: 'https://cdn.example.com/harbour.jpg', width: null, height: null },
    { alias: 'script', url: 'javascript:alert(1)', width: 1, height: 1 },
    { alias: 'protocol-relative', url: '//evil.example/a.jpg', width: 1, height: 1 },
    { alias: 'empty', url: null, width: null, height: null },
  ],
};
const site = 'https://www.example.com/';

show(imageSource(image, 'small', site));
assert.deepEqual(imageSource(image, 'small', site), { uri: 'https://www.example.com/var/site/storage/images/harbour-small.jpg', width: 300, height: 200 });
assert.deepEqual(imageSource(image, 'large'), { uri: 'https://cdn.example.com/harbour-large.jpg', width: 1200, height: 800 });
assert.deepEqual(imageSource(image, 'nosize'), { uri: 'https://cdn.example.com/harbour.jpg' });
assert.equal(imageSource(image, 'small'), null, 'a path of the site needs siteUrl');
assert.equal(imageSource(image, 'script', site), null);
assert.equal(imageSource(image, 'protocol-relative', site), null);
assert.equal(imageSource(image, 'empty', site), null);
assert.equal(imageSource(image, 'huge', site), null, 'an alias that was not asked for');
assert.equal(imageSource(null, 'small', site), null);
