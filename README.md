# useLoaderData() is undefined during SSR at percent-encoded URLs

A minimal Expo Router app (SDK 58, `web.output: "server"`) with one route, `app/[...path].tsx`, whose loader returns the path and whose component prints it.

At a URL with a percent-encoded character (`/caf%C3%A9`, `/a%20b`, `/a%2Fb`), `useLoaderData()` returns `undefined` during server rendering. The render throws, the server logs `SSR streaming render error: TypeError: Cannot read properties of undefined (reading 'path')`, and the response has an empty body. Plain URLs render.

## Reproduce

```sh
npm install
npm run export          # expo export -p web --clear
npm run serve           # expo serve --port 8099, leave it running
npm run check           # in a second terminal
```

`npm run check` requests four URLs and prints what the server rendered:

```
/plain       rendered loader data "plain" (loader data keyed "/plain")
/caf%C3%A9   EMPTY BODY: useLoaderData() was undefined during SSR (loader data keyed "/caf%C3%A9")
/a%20b       EMPTY BODY: useLoaderData() was undefined during SSR (loader data keyed "/a%20b")
/a%2Fb       EMPTY BODY: useLoaderData() was undefined during SSR (loader data keyed "/a%2Fb")
```

The terminal running `npm run serve` shows the `SSR streaming render error` for each of the last three.

## Why

- **Written:** expo-server's `getHtml()` keys the loader data with `resolveLoaderContextKey(route.page, params)`, on params from `parseParams()`, which aren't decoded. So the key is the encoded path, `/caf%C3%A9`.
- **Read:** `useLoaderData()` looks up `resolveLoaderPath(contextKey, routeInfo)`, and `routeInfo` comes from `getRouteInfoForMatchedRoute()`, whose `decodePathParams()` decodes each param. So it looks for `/café`.

The keys differ and the lookup misses. On the client, hydration misses the same way and the page fetches its loader data again.
