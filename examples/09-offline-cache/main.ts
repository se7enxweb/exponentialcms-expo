// A recipe for offline reading: keep the last answer of each query and show it when the network fails.
import assert from 'node:assert/strict';
import { createClient, ExponentialError, gql, type TypedDocument } from '@exponentialcms/client';
import { mockSite, show } from '../_mock/site.js';

// A stand-in of AsyncStorage (in an app: import AsyncStorage from '@react-native-async-storage/async-storage').
const storage = new Map<string, string>();
const AsyncStorage = {
  getItem: async (key: string) => storage.get(key) ?? null,
  setItem: async (key: string, value: string) => void storage.set(key, value),
};

let online = true;
const site = mockSite({
  operations: {
    News: () => (online ? { data: { children: { nodes: [{ name: 'Ten minutes of mobility' }] } } } : { fail: new TypeError('Network request failed') }),
  },
});
const client = createClient({ url: 'https://www.example.com', fetch: site.fetch, retry: { attempts: 2, baseDelayMs: 1 } });

/** The answer of a query, or the last stored one when the site cannot be reached; `stale` says which. */
async function readThrough<T>(key: string, document: TypedDocument<T>): Promise<{ data: T; stale: boolean }> {
  try {
    const data = await client.request(document);
    await AsyncStorage.setItem(key, JSON.stringify(data));
    return { data, stale: false };
  } catch (error) {
    const offline = error instanceof ExponentialError && (error.kind === 'network' || error.kind === 'timeout');
    const stored = offline ? await AsyncStorage.getItem(key) : null;
    if (stored === null) throw error;
    return { data: JSON.parse(stored) as T, stale: true };
  }
}

const News = gql<{ children: { nodes: { name: string }[] } }>`query News { children(parentId: 2, limit: 10) { nodes { name } } }`;
const first = await readThrough('news', News);
assert.equal(first.stale, false);

online = false;
const second = await readThrough('news', News);
show(second);
assert.equal(second.stale, true);
assert.deepEqual(second.data, first.data);

// nothing stored and offline: the error reaches the screen
await assert.rejects(readThrough('other', News), (e) => e instanceof ExponentialError && e.kind === 'network');
