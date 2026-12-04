// secureStoreAuth: the visitor's OAuth token from the secure store, refreshed once after a 401, forgotten on sign-out.
import assert from 'node:assert/strict';
import { createClient, gql } from '@exponentialcms/client';
import { secureStoreAuth, type SecureStore } from '@exponentialcms/expo';
import { mockSite, show } from '../_mock/site.js';

// An in-memory stand-in of expo-secure-store (in an app: import * as SecureStore from 'expo-secure-store').
const data = new Map<string, string>();
const store: SecureStore = {
  getItemAsync: async (key) => data.get(key) ?? null,
  setItemAsync: async (key, value) => void data.set(key, value),
  deleteItemAsync: async (key) => void data.delete(key),
};

const valid = new Set(['fresh-token']);
const site = mockSite({
  operations: {
    Me: (request) => {
      const auth = request.headers.get('Authorization');
      if (auth === null) return { data: { currentUser: { name: 'Anonymous User', signedInBy: 'anonymous' } } };
      if (!valid.has(auth.replace(/^Bearer /, ''))) return { status: 401, errors: [{ message: 'The token has expired.', extensions: { code: 'FORBIDDEN' } }] };
      return { data: { currentUser: { name: 'Ada', signedInBy: 'token' } } };
    },
  },
});

let refreshes = 0;
const auth = secureStoreAuth(store, 'exponential.token', async () => {
  refreshes++;
  // in an app: exchange the refresh token at the site's OAuth token end point, then store the new access token
  await store.setItemAsync('exponential.token', 'fresh-token');
  return true;
});
const client = createClient({ url: 'https://www.example.com', siteaccess: 'site', auth, fetch: site.fetch });
const Me = gql<{ currentUser: { name: string; signedInBy: string } }>`query Me { currentUser { name signedInBy } }`;

// 1. nothing stored: anonymous
assert.equal((await client.request(Me)).currentUser.signedInBy, 'anonymous');

// 2. after sign-in: store the token
await auth.setToken('expired-token');
const me = await client.request(Me); // 401, refresh() stores a fresh token, the request is sent again
show(me.currentUser, 'refreshes:', refreshes);
assert.equal(me.currentUser.signedInBy, 'token');
assert.equal(refreshes, 1);
assert.equal(data.get('exponential.token'), 'fresh-token');

// 3. sign out: the token is gone and requests are anonymous again
await auth.signOut();
assert.equal(data.has('exponential.token'), false);
assert.equal((await client.request(Me)).currentUser.signedInBy, 'anonymous');

// 4. another key, for an app with two sites
const other = secureStoreAuth(store, 'shop.token');
await other.setToken('t2');
assert.deepEqual(await other.headers(), { Authorization: 'Bearer t2' });
