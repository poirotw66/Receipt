import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const guides = JSON.parse(readFileSync(new URL("../src/data/kitchen-guides.json", import.meta.url)));
const pilot = guides.find(g => g.path === "/guides/stir-fry-moisture/").recipes;
// Later batches must also be excluded, even if the comparison list was saved before editing.
const recipesDir = new URL("../src/content/recipes/", import.meta.url);
const changed = new Set(pilot);
for (const file of readdirSync(recipesDir).filter(file => file.endsWith(".md"))) {
  const source = readFileSync(new URL(file, recipesDir), "utf8");
  const updated = source.match(/^updatedAt:\s*["']?(\d{4}-\d{2}-\d{2})/m)?.[1];
  if (!updated || updated >= "2026-12-12") changed.add(file.slice(0, -3));
}
const site = "https://recipe.bloss0m.com";
const url = slug => site + "/recipes/" + slug + "/";

function recipeCatalog() {
  const root = new URL("../dist/recipes/", import.meta.url);
  return readdirSync(root, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => {
    const html = readFileSync(new URL(entry.name + "/index.html", root), "utf8");
    const recipe = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
      .map(match => JSON.parse(match[1])).find(item => item["@type"] === "Recipe");
    assert.ok(recipe, entry.name);
    return { slug: entry.name, published: recipe.datePublished, category: recipe.recipeCategory };
  });
}

export function candidates({ baseline }, catalog = recipeCatalog(), excluded = changed) {
  assert.equal(baseline.nonBrand, true);
  assert.equal(day(baseline.end) - day(baseline.begin), 27);
  const pages = baseline.pages;
  for (const address of Object.keys(pages)) assert.equal(new URL(address).origin, site);
  function known(row) {
    return typeof row?.indexed === "boolean" && Number.isSafeInteger(row.impressions) && row.impressions >= 0;
  }
  return pilot.map(slug => {
    const target = catalog.find(entry => entry.slug === slug);
    assert.ok(target, slug);
    const base = pages[url(slug)];
    const choices = [];
    for (const other of catalog) {
      if (excluded.has(other.slug) || !["家常菜", "便當菜"].includes(other.category)) continue;
      const row = pages[url(other.slug)];
      if (!known(base) || !known(row) || row.indexed !== base.indexed) continue;
      const ageGap = Math.abs(day(target.published) - day(other.published));
      const impressionGap = Math.abs(row.impressions - base.impressions);
      choices.push({ ...other, ageGap, impressionGap, impressions: row.impressions, indexed: row.indexed });
    }
    choices.sort((a, b) => a.impressionGap - b.impressionGap || a.ageGap - b.ageGap || a.slug.localeCompare(b.slug));
    return { slug, published: target.published, baseline: base ?? null, choices };
  });
}

function day(date) {
  assert.match(date, /^\d{4}-\d\d-\d\d$/);
  assert.equal(new Date(date).toISOString().slice(0, 10), date);
  return Date.parse(date) / 86400000;
}

function stats(rows, launch) {
  const result = { pages: rows.length };
  for (const key of ["impressions", "clicks"]) {
    const values = rows.map(row => row?.[key]);
    const complete = values.length > 0 && values.every(n => Number.isSafeInteger(n) && n >= 0);
    result[key] = complete ? values.reduce((a, b) => a + b, 0) : null;
    values.sort((a, b) => a - b);
    const mid = Math.floor(values.length / 2);
    result[key + "Median"] = complete ? (values[mid] + values[values.length - 1 - mid]) / 2 : null;
  }
  result.indexed = rows.length && rows.every(row => typeof row?.indexed === "boolean")
    ? rows.filter(row => row.indexed).length : null;
  if (launch != null) result.recrawled = rows.length && rows.every(row => row?.lastCrawl)
    ? rows.filter(row => day(row.lastCrawl) > launch).length : null;
  return result;
}

export function report({ launch, controls = [], baseline, reviews }, excluded = changed) {
  const start = day(launch);
  assert.ok(Array.isArray(controls) && (!controls.length || controls.length === pilot.length));
  assert.equal(new Set(controls).size, controls.length);
  for (const slug of controls) {
    assert.match(slug, /^[a-z0-9-]+$/);
    assert.ok(!excluded.has(slug) && !pilot.includes(slug), "已改頁不可作對照 " + slug);
    readFileSync(new URL("../src/content/recipes/" + slug + ".md", import.meta.url));
  }
  const groups = { pilot: pilot.map(url), controls: controls.map(url), guides: guides.map(g => site + g.path) };
  function snapshot(data, before) {
    const end = day(data.end);
    assert.equal(end - day(data.begin), 27, "需使用連續 28 天");
    if (before) assert.equal(end, start - 1);
    else assert.ok(day(data.begin) > start, "排除部署當天");
    assert.equal(data.nonBrand, true, "請先在 GSC 排除品牌詞");
    for (const [address, row] of Object.entries(data.pages)) {
      assert.equal(new URL(address).origin, site);
      if (row.lastCrawl) assert.ok(day(row.lastCrawl) <= end);
    }
    const groupStats = Object.fromEntries(Object.entries(groups).map(([name, urls]) =>
      [name, stats(urls.map(address => data.pages[address]), before ? null : start)]));
    const guidePages = Object.fromEntries(groups.guides.map(address =>
      [address, stats([data.pages[address]], before ? null : start)]));
    return { ...groupStats, guidePages };
  }
  const base = snapshot(baseline, true);
  const summary = [];
  for (const item of reviews) {
    const now = snapshot(item, false);
    const previous = summary.at(-1);
    if (previous) assert.ok(day(item.end) > day(previous.end));
    const growth = {};
    for (const key of ["pilot", "controls"]) {
      const initial = base[key].impressions;
      growth[key] = initial && now[key].impressions != null ? now[key].impressions / initial - 1 : null;
    }
    const matched = controls.length > 0 && controls.every((slug, i) => {
      const target = baseline.pages[url(pilot[i])]?.indexed;
      return typeof target === "boolean" && target === baseline.pages[url(slug)]?.indexed;
    });
    const comparable = matched && Object.values(growth).every(Number.isFinite) &&
      now.pilot.indexed != null && now.controls.indexed != null &&
      now.pilot.recrawled === pilot.length && now.controls.recrawled === controls.length;
    const ahead = comparable && growth.pilot > growth.controls && now.pilot.indexed >= base.pilot.indexed;
    const consecutive = Boolean(ahead && previous?.ahead && day(item.end) - day(previous.end) === 14);
    summary.push({ end: item.end, ...now, growth, comparable, ahead, consecutive,
      decision: !controls.length ? "沒有未改版的對照頁，僅追蹤趨勢" :
        consecutive && day(item.end) - start >= 61 ? "可人工複核樣本量與擴批條件" : "保留觀察" });
  }
  return { launch, groups, baseline: base, reviews: summary };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const input = JSON.parse(readFileSync(process.argv[2], "utf8").replace(/^\uFEFF/, ""));
  console.log(JSON.stringify(process.argv.includes("--candidates") ? candidates(input) : report(input), null, 2));
}
