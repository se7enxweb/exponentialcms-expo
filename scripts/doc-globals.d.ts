// Ambient names the documentation's code blocks may use without setting them up first (scripts/check-doc-blocks.mjs
// type-checks every block with these files). Each stands for something your own app has.
import type { ExponentialClient } from '@exponentialcms/client';
import type { secureStoreAuth } from '@exponentialcms/expo';

declare global {
  /** The client of your app, as `createClient({ url, siteaccess, auth })` makes it. */
  const client: ExponentialClient;
  /** The sign-in of your app, as `secureStoreAuth(SecureStore)` makes it. */
  const auth: ReturnType<typeof secureStoreAuth>;
  /** The address of your site, `https://www.example.com`. */
  const siteUrl: string;
}

export {};
