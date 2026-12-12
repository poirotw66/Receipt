import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { candidates as select, report as liveReport } from "./prd007-report.mjs";

const controls = ["beef-mushroom-stirfry", "bento-black-pepper-beef", "beef-broccoli-stirfry"];
const slugs = ["garlic-tomato-tofu-eggs", "bento-stir-fried-cabbage", "high-protein-egg-white-stirfry", ...controls];
const excluded = new Set([...slugs.slice(0, 3), "cajun-fries"]);
const report = data => liveReport(data, excluded);
const candidates = (data, inventory) => select(data, inventory, excluded);
function period(begin, end, n) {
  const pages = Object.fromEntries(slugs.map((slug, i) =>
    ["https://recipe.bloss0m.com/recipes/" + slug + "/", {
      impressions: i < 3 ? n + i : 10, clicks: i, indexed: true, lastCrawl: end
    }]));
  return { begin, end, nonBrand: true, pages };
}
const input = { launch: "2026-01-01", controls, baseline: period("2025-12-04","2025-12-31", 10),
  reviews: [period("2026-01-24","2026-02-20", 20), period("2026-02-07","2026-03-06", 25)] };
const output = report(input);
const trends = liveReport({ ...input, controls: [] });
assert.equal(trends.reviews[1].comparable, false);
assert.equal(trends.reviews[1].controls.impressions, null);
assert.equal(trends.reviews[1].controls.impressionsMedian, null);
assert.equal(trends.reviews[1].consecutive, false);
assert.match(trends.reviews[1].decision, /僅追蹤趨勢/);
const inventory = [...slugs, "cajun-fries", "unmeasured"].map((slug, index) => ({
  slug, category: "家常菜", published: "2025-11-0" + (index + 1)
}));
const baseline = structuredClone(input.baseline);
const prefix = "https://recipe.bloss0m.com/recipes/";
baseline.pages[prefix + "cajun-fries/"] = { indexed: true, impressions: 10 };
baseline.pages[prefix + controls[0] + "/"].indexed = false;
assert.deepEqual(candidates({ baseline }, inventory)[0].choices.map(row => row.slug), controls.slice(1));
assert.equal(report({ ...input, baseline }).reviews[1].comparable, false);
baseline.pages[prefix + slugs[0] + "/"].impressions = null;
assert.deepEqual(candidates({ baseline }, inventory)[0].choices, []);
const guides = JSON.parse(readFileSync("src/data/kitchen-guides.json", "utf8"));
assert.deepEqual(Object.keys(output.reviews[0].guidePages), guides.map(g => "https://recipe.bloss0m.com" + g.path));
assert.equal(output.baseline.pilot.impressionsMedian, 11);
assert.equal(output.reviews[1].consecutive, true);
assert.equal(output.reviews[1].guides.impressions, null);
assert.throws(() => report({ ...input, controls: [slugs[0], ...controls.slice(1)] }));
for (const slug of ["water-lily-stem-egg-stirfry", "water-lily-stem-tofu-braise", "solo-sesame-chicken-rice"]) {
  assert.throws(() => liveReport({ ...input, controls: [slug, ...controls.slice(1)] }), /已改頁/);
}
assert.throws(() => report({ ...input, baseline: { ...input.baseline, nonBrand: false } }));
const first = Object.values(input.reviews[1].pages)[0];
first.indexed = false;
assert.equal(report(input).reviews[1].consecutive, false);
first.indexed = true;
first.lastCrawl = input.launch;
assert.equal(report(input).reviews[1].comparable, false);
first.lastCrawl = input.reviews[1].end;
first.impressions = null;
assert.equal(report(input).reviews[1].pilot.impressions, null);
assert.equal(report(input).reviews[1].consecutive, false);
input.reviews[1].pages["https://www.bloss0m.com/"] = {};
assert.throws(() => report(input));
console.log("PRD-007 reporting safeguards passed using synthetic data.");
