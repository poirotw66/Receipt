import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import sharp from "sharp";
import { readLibrary, visit, toggleSaved } from "../src/lib/recipe-library.js";

const blank = readLibrary(null);
assert.deepEqual(readLibrary("{broken"), blank);
assert.deepEqual(readLibrary('{"saved":["egg","egg","../",{},1],"recent":false}').saved, ["egg"]);
let state = toggleSaved(blank, "egg");
for (let i = 1; i <= 15; i++) state = visit(state, "r-" + i);
assert.equal(state.recent.length, 12);
assert.equal(state.recent.at(-1), "r-4");
state = visit(state, "r-9");
assert.deepEqual(state.recent.slice(0, 2), ["r-9", "r-15"]);
assert.equal(state.recent.filter(s => s === "r-9").length, 1);
assert.deepEqual(state.saved, ["egg"]);
assert.deepEqual(visit({ ...state, paused: true }, "skip").recent, state.recent);
assert.deepEqual(readLibrary(JSON.stringify(state)), state);
assert.deepEqual(toggleSaved(state, "egg").saved, []);
assert.deepEqual(blank.saved, []);

const html = path => readFileSync("dist" + path + "index.html", "utf8");
const catalog = JSON.parse(readFileSync("dist/recipe-library.json", "utf8"));
const cards = html("/recipes/");
const slugs = [...cards.matchAll(/data-save-card="([^"]+)"/g)].map(m => m[1]);
assert.deepEqual(catalog.map(item => item.slug).sort(), slugs.sort());
assert.ok(slugs.length && new Set(slugs).size === slugs.length);
assert.ok(!html("/en/recipes/").includes("data-save-card="));
let total = 0, thumbs = 0;
for (const { slug, title, minutes } of catalog) {
  const page = html("/recipes/" + slug + "/");
  const path = "/thumbs/" + slug + ".webp";
  const full = "public/images/recipes/" + slug + ".webp";
  const source = await sharp(full).metadata();
  const reduced = await sharp("dist" + path).metadata();
  assert.equal(reduced.width, 400, slug);
  assert.equal(reduced.height, source.height / 2, slug);
  assert.equal(reduced.format, "webp", slug);
  assert.ok(title && minutes > 0 && cards.includes('srcset="' + path + ' 400w,'), slug);
  assert.ok(page.includes('data-save-detail="' + slug + '"'), slug);
  assert.ok(page.includes('data-view-photo') && page.includes('height="' + source.height + '"'), slug);
  total += statSync(full).size;
  thumbs += statSync("dist" + path).size;
}
assert.ok(thumbs < total);
console.log("Recipe library and images verified", { recipes: slugs.length, total, thumbs });
