// Read-only. Run with the server URL and optionally its canonical HTTPS origin.
import assert from "node:assert/strict";
const base = new URL(process.argv[2] || "http://127.0.0.1:36127");
const live = base.protocol === "https:";
const expected = new URL(process.argv[3] || (live ? base : "https://foxlune.onrender.com")).origin;
async function get(path, status = 200, method = "GET") {
  const response = await fetch(new URL(path, base), {
    headers: { "User-Agent": "Twitterbot/1.0" },
    method,
    signal: AbortSignal.timeout(60000),
  });
  assert.equal(response.status, status, method + " " + path + " returned " + response.status);
  return response;
}
const robots = await (await get("/robots.txt")).text();
assert(robots.includes("Sitemap: " + expected + "/sitemap.xml"));
for (const path of ["/api/", "/dashboard", "/portal", "/login"]) assert(robots.includes("Disallow: " + path));
const xml = await (await get("/sitemap.xml")).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]));
assert(urls.length > 40);
const paths = urls.map((u) => u.pathname);
assert.equal(paths.length, new Set(paths).size);
const titles = new Set(),
  descriptions = new Set(),
  images = new Set(),
  linked = new Set();
const canonical = (html) => new URL(html.match(/<link rel="canonical" href="([^"]+)"/)[1]).href;
for (const url of urls) {
  const { pathname: path } = url;
  assert.equal(url.href, expected + path);
  assert(!/^\/(api|dashboard|health|login|portal|share)/.test(path));
  const html = await (await get(path)).text();
  assert.equal(canonical(html), url.href);
  const head = html.split("</head>")[0];
  assert(!head.includes("noindex"), path);
  assert(!html.includes("foxlune.example"), path);
  const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = head.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert(title && description, path);
  titles.add(title);
  descriptions.add(description);
  const image = new URL(head.match(/property="og:image" content="([^"]+)"/)[1]);
  assert.equal(image.origin, expected);
  assert(head.includes('name="twitter:card" content="summary_large_image"'));
  assert.equal(new URL(head.match(/property="og:url" content="([^"]+)"/)[1]).href, url.href);
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])[
    "@graph"
  ];
  for (const type of [
    "Organization",
    "WebSite",
    "WebPage",
    ...(path === "/" ? [] : ["BreadcrumbList"]),
    ...(path.startsWith("/blog/") ? ["BlogPosting"] : path.startsWith("/services/") ? ["Service"] : []),
  ]) {
    assert(
      schema.some((node) => node["@type"] === type),
      path + " " + type,
    );
  }
  for (const [, href] of html.matchAll(/<a [^>]*?href="(\/[^"]*)"/g)) {
    const link = new URL(href, base).pathname;
    if (link !== "/login" && link !== "/portal") assert(paths.includes(link), path + " links to " + link);
    linked.add(link);
  }
  images.add(image.pathname);
  if (!live || path === "/" || path.startsWith("/blog/")) {
    const res = await get(image.pathname);
    assert(res.headers.get("content-type").includes("image/png"));
    const png = Buffer.from(await res.arrayBuffer());
    assert.equal(png.readUInt32BE(16), 1200);
    assert.equal(png.readUInt32BE(20), 630);
  }
}
assert.equal(titles.size, paths.length);
assert.equal(descriptions.size, paths.length);
assert.equal(images.size, paths.length);
assert(paths.every((path) => linked.has(path)));
const quote = await (await get("/contact?service=web-development")).text();
assert.equal(canonical(quote), expected + "/contact");
assert(
  quote.includes('value="web-development" selected') || quote.includes('selected="" value="web-development"'),
);
assert((await (await get("/login")).text()).includes("noindex"));
await get("/api/traffic", 401);
await get("/health");
await get("/blog/no-such-guide", 404);
console.log(
  "OK",
  paths.length,
  "public pages, unique metadata and social cards,",
  paths.filter((p) => p.startsWith("/blog/")).length,
  "articles. Confirmed sitemap, robots, structured data, internal links, private reports, health and contact prefill.",
);
assert((await (await get("/portal")).text()).includes("noindex"));
await get("/api/billing", 401);
await get("/api/content", 401);
await get("/api/meetings", 401);
await get("/api/portal", 401);
assert(paths.includes("/services/mobile-app-development/flutter-app-development"));
const appForm = await (
  await get("/contact?service=mobile-app-development&interest=Flutter+App+Development")
).text();
assert.match(appForm, /selected="">Flutter App Development/);
console.log("OK private portal, billing, CMS, meetings and Flutter quote prefill");
