// Requests the exported app (served by `npm run serve`) at plain and percent-encoded URLs and reports what SSR rendered.
const base = process.argv[2] ?? "http://localhost:8099";

for (const path of ["/plain", "/caf%C3%A9", "/a%20b", "/a%2Fb"]) {
  const html = await (await fetch(base + path)).text();
  const rendered = html.match(/Loader data: (?:<!-- -->)?([^<]*)/)?.[1]?.replaceAll("&quot;", "\"");
  const key = html.match(/__EXPO_ROUTER_LOADER_DATA__ = JSON\.parse\("\{\\"([^\\]*)/)?.[1];
  console.log(path.padEnd(12), rendered ? `rendered loader data ${rendered}` : "EMPTY BODY: useLoaderData() was undefined during SSR", `(loader data keyed "${key}")`);
}
