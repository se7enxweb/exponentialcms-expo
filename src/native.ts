/** Images and sign-in for apps. */

import { bearerToken, type AuthStrategy } from '@exponentialcms/client';

/** The fields of an Image (GraphQL) read here: ask for variations(aliases: [...]). */
export interface ImageVariations {
  alt?: string | null;
  variations?: { alias: string; url: string | null; width: number | null; height: number | null }[];
}

/**
 * The source of react-native's Image for an image alias: { uri, width, height }. A path of the site gets the site's
 * address in front (an app has no origin of its own). null without that alias or with an address that is not http(s).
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
  if (variation.width) source.width = variation.width;
  if (variation.height) source.height = variation.height;
  return source;
}

/** What the sign-in needs of expo-secure-store (getItemAsync, setItemAsync, deleteItemAsync). */
export interface SecureStore {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

/**
 * An OAuth token of the visitor in the secure store (never a personal API key in an app: anybody can read an app's
 * bundle). refresh() is called once after a 401; return true when it stored a new token.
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
