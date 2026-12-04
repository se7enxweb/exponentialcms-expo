# Testing with the mock

**What this is.** How to test app code that uses `@exponentialcms/expo` in Node, without a phone or simulator:
stand-ins for `Text`, `View` and `Image`, `react-test-renderer`, a mock site for the client, and an in-memory secure
store. **When to use it.** Unit tests and CI of your app; the package's own examples work this way.

Quick example, render the rich text and read what came out:

```ts
import { createElement, type ReactNode } from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { createNativeRichText } from '@exponentialcms/expo';

const Text = (props: { children?: ReactNode }) => createElement('Text', props, props.children);
const View = (props: { children?: ReactNode }) => createElement('View', props, props.children);
const RichText = createNativeRichText({ Text, View });

let renderer: TestRenderer.ReactTestRenderer | undefined;
await act(async () => {
  renderer = TestRenderer.create(createElement(RichText, { xml: '<section><paragraph>Hello</paragraph></section>' }));
});
console.log(JSON.stringify(renderer?.toJSON())); // {"type":"View",...,"children":[{"type":"Text",...,"children":["Hello"]}]}
```

## Why it works without React Native

The package imports no React Native module: you hand it `Text` and `View`. In a test, hand it components that render
host elements named `Text` and `View`; `react-test-renderer` shows them by name and keeps their props (`style`,
`accessibilityRole`, `onPress`). [`examples/_mock/native.ts`](../examples/_mock/native.ts) has these stand-ins and
small helpers (`render`, `hosts`, `textOf`, `press`, `unmount`); copy it into your tests.

With Jest and the `jest-expo` preset you can also render with the real React Native components; the package behaves
the same.

## The mock site

[`examples/_mock/site.ts`](../examples/_mock/site.ts) is a fetch that answers like `/api/graphql`, by operation name,
with the server's headers and error shapes. Pass `fetch: site.fetch` to `createClient`. `@exponentialcms/mock` (a
full mock server with a schema) is another option once it is published.

## An in-memory secure store

```ts
import type { SecureStore } from '@exponentialcms/expo';

export function memoryStore(): SecureStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItemAsync: async (key) => data.get(key) ?? null,
    setItemAsync: async (key, value) => void data.set(key, value),
    deleteItemAsync: async (key) => void data.delete(key),
  };
}
```

## What to test

| Area | Assert |
|---|---|
| rich text | headings have `accessibilityRole: 'header'`; your styles reach the right elements; links call your router |
| links | `javascript:` and custom schemes are not pressable; links into the site resolve to your routes |
| images | `imageSource` gets `siteUrl` for paths; screens show a placeholder for `null` |
| sign-in | anonymous without a token; the token is sent after `setToken`; `refresh` runs once after a 401; `signOut` clears it |
| offline | a network error shows the stored copy; a GraphQL error is not hidden |

Set `IS_REACT_ACT_ENVIRONMENT = true` on `globalThis` before rendering with `act`, as the stand-ins file does.
`react-test-renderer` is deprecated in React 19 but works; React Native Testing Library is the long-term choice.
