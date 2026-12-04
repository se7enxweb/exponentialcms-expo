# Installation

**What this is.** How to add `@exponentialcms/expo` and its peers to an Expo or React Native app with each package
manager, and which versions work together. **When to use it.** Setting up an app.

Quick example:

```bash
npx expo install expo-secure-store
npm install @exponentialcms/expo @exponentialcms/client @exponentialcms/richtext @exponentialcms/react
```

## Package managers

| Tool | Command |
|---|---|
| npm | `npm install @exponentialcms/expo @exponentialcms/client @exponentialcms/richtext` |
| pnpm | `pnpm add @exponentialcms/expo @exponentialcms/client @exponentialcms/richtext` |
| Yarn | `yarn add @exponentialcms/expo @exponentialcms/client @exponentialcms/richtext` |
| Bun | `bun add @exponentialcms/expo @exponentialcms/client @exponentialcms/richtext` |
| Deno | not a target: Deno does not run React Native apps |

Add `@exponentialcms/react` for `useQuery`, and `expo-secure-store` (with `npx expo install`, so its version fits your
Expo SDK) for `secureStoreAuth`.

### Before the first npm release

Until 1.0.0 is on the npm registry, install from GitHub. The packages build themselves on install (`prepare`):

```bash
npm install github:se7enxweb/exponentialcms-expo github:se7enxweb/exponentialcms-client github:se7enxweb/exponentialcms-richtext github:se7enxweb/exponentialcms-react
```

Pin commits for reproducible builds: `github:se7enxweb/exponentialcms-expo#<commit>`.

### pnpm and Metro

Metro (the React Native bundler) follows symbolic links since React Native 0.73. With an older version and pnpm, set
`node-linker=hoisted` in `.npmrc`.

## Peers

| Peer | Version | Why |
|---|---|---|
| `react` | 18 or later | the rich text component |
| `@exponentialcms/client` | 1.x | `secureStoreAuth` returns its `AuthStrategy` |
| `@exponentialcms/richtext` | 1.x | `createNativeRichText` parses with it and checks links with its `safeHref` |

The package itself imports **no** React Native or Expo module. `react-native` and `expo-secure-store` come from your
app, which passes them in.

## Platforms

| Platform | Supported | Tested in CI | Notes |
|---|---|---|---|
| Node.js (tests, the examples) | 20, 22, 24 | yes, every push | with a test renderer and stand-ins for `Text` and `View` |
| iOS and Android with Expo SDK 50+ | yes | no | the package uses no native module of its own |
| bare React Native 0.73+ | yes | no | `expo-secure-store` works in bare apps through `expo-modules` |
| React Native Web, Expo web | yes | no | pass React Native Web's `Text` and `View`; the secure store has no web implementation, use another `SecureStore` |
| Hermes and JSC | yes | no | plain ES2022, no `eval`, no `Intl` |

"No" means: built from standard React and JavaScript, which these platforms provide, but CI does not run there.
Report a problem on one of them as a bug.

## Streaming (subscriptions)

React Native's built-in `fetch` cannot stream a response body. `client.subscribe()` needs one that can: Expo SDK 52+
has `expo/fetch`; pass it as the client's `fetch`. See [subscriptions.md](subscriptions.md).

## Module formats

ESM (`import`) and CommonJS (`require`) builds, both typed; Metro uses either. The package is `sideEffects: false`.

## TypeScript

The types need `"jsx": "react-jsx"` (Expo's default) and `"strict": true` is recommended. Expo's `tsconfig.json`
(`extends: "expo/tsconfig.base"`) works as it is.
