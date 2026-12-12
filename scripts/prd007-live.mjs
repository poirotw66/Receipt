import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

// Public HTTP observations only. Indexing and Google-selected canonicals require GSC.
const origin = "https://recipe.bloss0m.com";
const guides = JSON.parse(readFileSync("src/data/kitchen-guides.json", "utf8"));
const pilot = guides.find(g => g.path === "/guides/stir-fry-moisture/");
const recipes = new Set(guides.flatMap(g => [...g.recipes, ...(g.comparisons ?? [])]));
const ingredients = new Set(guides.flatMap(g => g.ingredients));
const priority = ["/", ...guides.map(g => g.path), ...Array.from(recipes, s => "/recipes/" + s + "/"),
  ...Array.from(ingredients, s => "/ingredients/" + s + "/")];
async function get(path) {
  const response = await fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, path + " returned " + response.status);
  return { body: await response.text(), robots: response.headers.get("x-robots-tag") ?? "" };
}
async function locations(path) {
  const { body } = await get(path);
  const rows = Array.from(body.matchAll(/<loc>([^<]+)<\/loc>/g), ([, href]) => {
    assert.ok(href.startsWith(origin + "/"), href);
    return href.slice(origin.length);
  });
  assert.ok(rows.length, "Empty sitemap " + path);
  return rows;
}
const maps = await locations("/sitemap-index.xml");
const groups = await Promise.all(maps.map(locations));
const urls = new Set(groups.flat());
assert.equal(urls.size, groups.flat().length);
const states = ["/tools/fridge-recipe/?ingredients=egg", "/weekly-menu/?recipe=" + pilot.recipes[0]];
const paths = [...priority, "/about/", "/editorial/", "/weekly-menu/", "/tools/fridge-recipe/", ...states];
const checks = await Promise.all(paths.map(async path => {
  const { body, robots } = await get(path);
  const clean = path.split("?")[0];
  assert.ok(body.includes('rel="canonical" href="' + origin + clean + '"'), path);
  assert.ok(urls.has(clean), clean);
  const excluded = /noindex/i.test(robots) || /<meta[^>]+name="robots"[^>]+noindex/i.test(body);
  assert.equal(excluded, states.includes(path), path);
  for (const guide of guides) {
    const targets = [
      ...[...guide.recipes, ...(guide.comparisons ?? [])].map(slug => `/recipes/${slug}/`),
      ...guide.ingredients.map(slug => `/ingredients/${slug}/`)
    ];
    if (path === "/" || targets.includes(path)) {
      assert.ok(body.includes(`href="${guide.path}"`), path + " → " + guide.path);
    }
    if (path === guide.path) {
      for (const target of targets) assert.ok(body.includes(`href="${target}"`), path + " → " + target);
    }
  }
  if (path.startsWith("/recipes/")) {
    assert.ok(body.includes("data-recipe-credit"), path);
    assert.ok(body.includes('href="/weekly-menu/?recipe=' + path.split("/")[2] + '"'), path);
  }
  return { path, status: 200, canonical: clean, excluded };
}));
console.log(JSON.stringify({
  observed: new Date().toISOString(),
  sitemaps: Object.fromEntries(maps.map((map, i) => [map, groups[i].length])),
  unique: urls.size, checks
}, null, 2));
