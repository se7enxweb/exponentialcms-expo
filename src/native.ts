/** Images and sign-in for apps. */

import { bearerToken, type AuthStrategy } from '@exponentialcms/client';

/**
 * The fields of an `Image` (GraphQL) that {@link imageSource} reads. Ask for them in the query:
 * `image { alt variations(aliases: ["small", "large"]) { alias url width height } }`.
 *
 * @example
 * ```ts
 * import { imageSource, type ImageVariations } from '@exponentialcms/expo';
 *
 * const image: ImageVariations = { alt: 'Harbour', variations: [{ alias: 'small', url: '/var/site/storage/a.jpg', width: 300, height: 200 }] };
 * imageSource(image, 'small', 'https://www.example.com'); // { uri: 'https://www.example.com/var/site/storage/a.jpg', width: 300, height: 200 }
 * ```
 */
export interface ImageVariations {
  alt?: string | null;
  variations?: { alias: string; url: string | null; width: number | null; height: number | null }[];
}

/**
 * The `source` of React Native's `Image` for an image alias: `{ uri, width, height }`. A path of the site
 * (`/var/...`) gets `siteUrl` in front, because an app has no origin of its own. `null` when the alias was not asked
 * for, when its address is empty, when a path comes without `siteUrl`, or when the address is not `http:`/`https:`
 * (`javascript:`, `data:`, `//host`). `width` and `height` are set when the server sent a positive integer.
 *
 * @param image - The Image value, or null.
 * @param alias - The image alias to use.
 * @param siteUrl - The site address, for paths of the site.
 *
 * @example
 * ```ts
 * import { createElement } from 'react';
 * import { Image } from 'react-native';
 * import { imageSource, type ImageVariations } from '@exponentialcms/expo';
 *
 * declare const image: ImageVariations;
 * const source = imageSource(image, 'medium', 'https://www.example.com');
 * const element = source ? createElement(Image, { source, accessibilityLabel: image.alt ?? '' }) : null;
 * ```
 */
export function imageSource(image: ImageVariations | null | undefined, alias: string, siteUrl?: string): { uri: string; width?: number; height?: number } | null {
  const variation = image?.variations?.find((v) => v.alias === alias);
  if (!variation?.url) return null;
  let uri = variation.url.trim();
  if (uri.startsWith('/') && !uri.startsWith('//')) {
    if (!siteUrl) return null;
    uri = siteUrl.replace(/\/+$/, '') + uri;
  }
  if (!/^https?:\/\//i.test(uri)) return null;
  const source: { uri: string; width?: number; height?: number } = { uri };
  // sizes go into the layout: positive integers only, whatever the server sent
  if (isPositiveInteger(variation.width)) source.width = variation.width;
  if (isPositiveInteger(variation.height)) source.height = variation.height;
  return source;
}

function isPositiveInteger(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

/**
 * What {@link secureStoreAuth} needs of a key-value store: `getItemAsync`, `setItemAsync` and `deleteItemAsync`, as
 * `expo-secure-store` has them. Any object with these three functions works (a keychain wrapper, a test store).
 *
 * @example
 * ```ts
 * import * as ExpoSecureStore from 'expo-secure-store';
 * import type { SecureStore } from '@exponentialcms/expo';
 *
 * const store: SecureStore = ExpoSecureStore;
 * const memory: SecureStore = (() => {
 *   const data = new Map<string, string>();
 *   return {
 *     getItemAsync: async (key) => data.get(key) ?? null,
 *     setItemAsync: async (key, value) => void data.set(key, value),
 *     deleteItemAsync: async (key) => void data.delete(key),
 *   };
 * })();
 * ```
 */
export interface SecureStore {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

/**
 * An `AuthStrategy` of `@exponentialcms/client` that sends the visitor's OAuth token from the secure store as
 * `Authorization: Bearer <token>`, read before every request. Without a stored token requests are anonymous.
 * `setToken()` stores a token after sign-in, `signOut()` deletes it. `refresh`, when given, is called once after a
 * 401; return `true` when it stored a new token, so the request is sent again. Never store a personal API key in an
 * app: anybody can read an app's bundle and storage on a rooted device.
 *
 * @param store - `expo-secure-store`, or any {@link SecureStore}.
 * @param key - The storage key (default `exponential.token`).
 * @param refresh - Called once after a 401.
 *
 * @example
 * ```ts
 * import * as SecureStore from 'expo-secure-store';
 * import { createClient } from '@exponentialcms/client';
 * import { secureStoreAuth } from '@exponentialcms/expo';
 *
 * const auth = secureStoreAuth(SecureStore);
 * const client = createClient({ url: 'https://www.example.com', siteaccess: 'site', auth });
 *
 * await auth.setToken('the-oauth-access-token'); // after the sign-in flow
 * await auth.signOut();                           // forget it
 * ```
 */
export function secureStoreAuth(store: SecureStore, key = 'exponential.token', refresh?: () => Promise<boolean>): AuthStrategy & {
  setToken(token: string): Promise<void>;
  signOut(): Promise<void>;
} {
  const strategy = bearerToken(async () => (await store.getItemAsync(key)) ?? '', refresh);
  return Object.assign(strategy, {
    setToken: (token: string) => store.setItemAsync(key, token),
    signOut: () => store.deleteItemAsync(key),
  });
}
