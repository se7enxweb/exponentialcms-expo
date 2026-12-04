# Troubleshooting

**What this is.** Symptoms, causes and fixes for what commonly goes wrong in an Exponential app with
`@exponentialcms/expo`. **When to use it.** Something does not show, does not open, or does not sign in.

Quick example, the first check: who am I, where, and is the site reachable from the device?

```ts
const who = await client.execute<{ siteaccess: { name: string }; currentUser: { signedInBy: string } }>(
  '{ siteaccess { name } currentUser { signedInBy } }',
);
console.log(who.data, who.requestId);
```

## Rich text

| Symptom | Cause | Fix |
|---|---|---|
| nothing shows | the query asked for the field without `{ xml }`, or the field is empty | `body { xml }` |
| the screen crashes with `XmlParseError` | the field is not `ezxmltext`, or the XML was cut | parse in a `try` and pass `document` ([errors-and-retries.md](errors-and-retries.md)) |
| links are not pressable | no `onLink` given | pass `onLink` |
| a link is not pressable though `onLink` is given | its address is not `http(s)`, `mailto`, `tel` or a path (for example `myapp://`), or `resolveLink` returned `null` | resolve links into the site to paths and route them in `onLink` |
| `Linking.openURL` rejects | the address is a path (`/about`) | route paths inside the app, or resolve them to absolute addresses |
| the bullet sits above the text | your `listItem` style replaced `flexDirection: 'row'` | include `flexDirection: 'row'` in it |
| the text remounts on every render | `createNativeRichText` is called inside a component | call it once at module level |
| an embedded image is missing | no `embed` option | pass `embed` |
| a custom block has no style | its key is `custom:<name>` | add `styles['custom:<name>']` |

## Images

| Symptom | Cause | Fix |
|---|---|---|
| `imageSource` gives `null` | the alias was not in `variations(aliases: [...])`; a path without `siteUrl`; an address that is not `http(s)` | ask for the alias; pass `siteUrl` |
| the image has no size | the server sent no width/height | give the `Image` a style with width and `aspectRatio` |
| images over `http:` do not load on iOS | App Transport Security | serve images over `https:` |

## Sign-in

| Symptom | Cause | Fix |
|---|---|---|
| requests stay anonymous after sign-in | `setToken` was not awaited, or another `key` was used | `await auth.setToken(token)` with the same key |
| a 401 loop | `refresh` returns `true` without storing a working token | store the new token before returning `true` |
| works on iOS, not on web | `expo-secure-store` has no web implementation | pass another `SecureStore` on the web |
| "The token has expired" right after sign-in | the device clock is far off, or the token is for another site | check the clock and the OAuth client |

## Network

| Symptom | Cause | Fix |
|---|---|---|
| `ExponentialNetworkError` on Android emulator with `localhost` | `localhost` is the emulator itself | use `10.0.2.2` or your machine's address |
| `ExponentialInvalidResponseError` on a hotel Wi-Fi | a captive portal answers instead of the site | show "check your connection" |
| subscriptions never yield | React Native's `fetch` cannot stream | pass `fetch` of `expo/fetch` ([subscriptions.md](subscriptions.md)) |
| `ExponentialRateLimitError` for many users at once | they share one carrier IP and the anonymous limit | a public read key, persisted queries, a device cache |
| `ExponentialShieldChallengeError` | the site's request shield wants a browser check | ask the site to exempt `/api/**` |

## Getting help

Collect the package versions, the Expo SDK and React Native versions, the platform, the `requestId` of a failing
request and the error's `kind`, `status` and `codes`.
