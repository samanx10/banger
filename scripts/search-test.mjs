import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const read = (path) => readFileSync("out" + path, "utf8");
const resources = readdirSync("out/library", { withFileTypes: true })
  // Next emits segment-prefetch folders such as out/library/__next.library/; they are not pages.
  .filter((item) => item.isDirectory() && !item.name.startsWith("__next"))
  .map((item) => "/library/" + item.name + "/");
const paths = ["/", "/auto/", "/about/", "/benchmarks/", "/showcase/", "/library/", "/changelog/", "/privacy/", ...resources];
const index = read("/library/index.html");
const home = read("/index.html");
const origin = home.match(
  /<link rel="canonical" href="(https?:\/\/[^/]+)\/"\/>/,
)?.[1];
const titles = new Set(),
  descriptions = new Set();
assert.equal(resources.length, JSON.parse(read("/content/index.json")).length);
for (const path of paths) {
  const html = read(path + "index.html");
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  const description = html.match(
    /<meta name="description" content="([^"]+)"/,
  )?.[1];
  assert.ok(title && !titles.has(title), path);
  assert.ok(description && !descriptions.has(description), path);
  titles.add(title);
  descriptions.add(description);
  assert.equal(html.match(/<h1\b/g)?.length, 1, path);
  assert.doesNotMatch(html, /name="robots" content="noindex/);
  if (origin) {
    assert.ok(
      html.includes('rel="canonical" href="' + origin + path + '"'),
      path,
    );
    // Library pages get their own preview image; every other page uses the shared one.
    const image = resources.includes(path)
      ? "/og/" + path.split("/")[2] + ".png"
      : "/banger-social.jpg";
    assert.ok(
      html.includes('property="og:image" content="' + origin + image + '"'),
      path,
    );
  }
  const schema = Array.from(
    html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
    (m) => JSON.parse(m[1]),
  );
  if (resources.includes(path)) {
    assert.ok(index.includes('href="' + path + '"'), path);
    assert.match(html, /<article>[\s\S]{200,}<\/article>/);
    assert.equal(schema[0]["@type"], "TechArticle");
    if (origin) {
      const crumbs = schema.find((item) => item["@type"] === "BreadcrumbList");
      assert.deepEqual(crumbs.itemListElement.map((item) => item.position), [1, 2]);
      assert.equal(crumbs.itemListElement[0].item, origin + "/library/");
    }
  }
  if (path === "/" && origin)
    assert.ok(
      schema.some((item) => item["@type"] === "VideoObject" && item.transcript),
    );
}
const lastmods = read("/sitemap.xml").match(/<lastmod>.*?<\/lastmod>/g) ?? [];
for (const tag of lastmods)
  assert.ok(Date.parse(tag.slice(9, -10)) <= Date.now(), tag);
// A full checkout dates every page; a shallow one dates none.
if (origin && lastmods.length)
  assert.ok(new Set(lastmods).size > 1, "every page has the same lastmod");
const urls = Array.from(
  read("/sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g),
  (m) => m[1],
);
if (origin) {
  assert.deepEqual(urls.sort(), paths.map((path) => origin + path).sort());
  assert.ok(
    read("/robots.txt").includes("Sitemap: " + origin + "/sitemap.xml"),
  );
} else {
  assert.equal(urls.length, 0);
  console.warn(
    "SITE_URL missing at build time. Configure the canonical domain before submitting a sitemap.",
  );
}
console.log("Checked", paths.length, "exported pages.");
