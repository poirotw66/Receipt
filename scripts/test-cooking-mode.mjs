import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { checkTimes, clockText, readDuration, remainingSeconds } from "../src/lib/cook-timer.js";

assert.deepEqual(checkTimes("190°C 炸 10 分鐘，翻面再炸 8 分鐘。"), [600, 480]);
assert.deepEqual(checkTimes("爆香蒜末 30 秒，中火炒 2 分鐘。"), [30, 120]);
assert.deepEqual(checkTimes("煎 1～2 分鐘，烤 4 至 6 分鐘，再燜 1.5 小時。"), [60, 240, 5400]);
assert.deepEqual(checkTimes("煮 1.5～2 分鐘，最後 1 分鐘看鍋底。"), [90]);
assert.deepEqual(checkTimes("煮到比包裝建議時間少約 1 分鐘。"), []);
assert.deepEqual(checkTimes("依包裝時間少煮 1 分鐘，回鍋拌 30 秒。"), [30]);
assert.deepEqual(checkTimes("1 小時內已冷藏且冷藏不超過 24 小時的飯。"), []);
assert.deepEqual(checkTimes("加水 80 毫升，1/2 小匙糖。"), []);
assert.equal(readDuration("1", "05"), 65);
assert.equal(readDuration("", "8"), 8);
assert.equal(readDuration("1440", "0"), 86400);
for (const values of [["", ""], ["-1", "10"], ["1440", "01"], ["0", "60"], ["1.5", "0"], ["a","0"]]) {
  assert.equal(readDuration(...values), 0);
}
assert.equal(clockText(65), "01:05");
assert.equal(clockText(3661), "01:01:01");
assert.equal(remainingSeconds({ end: 31000, left: 30 }, 19501), 12);
assert.equal(remainingSeconds({ end: 31000, left: 30 }, 90000), 0);
assert.equal(remainingSeconds({ end: null, left: 12 }, 90000), 12);

const recipes = readdirSync("src/content/recipes").filter(f => f.endsWith(".md")).map(f => f.slice(0,-3));
const remedies = JSON.parse(readFileSync("src/data/recipe-remedies.json", "utf8"));
assert.deepEqual(Object.keys(remedies).sort(), recipes.sort());
let timed = 0;
for (const slug of recipes) {
  const html = readFileSync("dist/recipes/" + slug + "/index.html", "utf8");
  assert.match(html, /<dialog class="cook-mode"/, slug);
  assert.ok(html.includes('id="rescue"') && html.includes('href="#rescue"'), slug);
  assert.equal(remedies[slug].length, 3, slug);
  for (const value of remedies[slug]) {
    assert.ok(value.trim() && html.includes(value.replaceAll("&", "&amp;")), slug);
  }
  const recipe = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .map(match => JSON.parse(match[1])).find(entry => entry["@type"] === "Recipe");
  for (const step of recipe.recipeInstructions) if (checkTimes(step.text).length) timed++;
}
console.log("Cooking mode and remedies verified on", recipes.length, "recipes with", timed, "timed steps.");
