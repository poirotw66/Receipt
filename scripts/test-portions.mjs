import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { portion } from "../src/lib/portion.js";
import { shoppingList } from "../src/lib/weekly-menu.js";

assert.equal(portion("豆腐", "1/3", "盒", 1, 3), "1盒");
assert.equal(portion("鹽", "1/8", "小匙", 8, 1), "1/64小匙");
assert.equal(portion("小黃瓜", "0.5", "條", 1, 3), "1.5條");
assert.equal(portion("蛋", "2", "顆", 3, 5), "3 又 1/3顆");
assert.equal(portion("歐包", "2", "片（共約 100 克）", 1, 2), "4片（共約 200 克）");
assert.equal(portion("蝦", "180", "公克（去殼淨重）", 2, 3), "270公克（去殼淨重）");
assert.equal(portion("黑胡椒", "少許", "", 1, 4), "少許");
assert.equal(portion("水", "依刻度", "", 1, 4), "依刻度");
assert.throws(() => portion("蛋", "1", "顆", 0, 3), RangeError);
for (const item of [["外鍋用水", "0.8", "杯"], ["中性耐炸油", "500", "毫升"], ["中性油", "1.5", "公升"]]) {
  const expected = item[1] + item[2] + "（每鍋）";
  assert.equal(portion(...item, 1, 8), expected);
  assert.equal(shoppingList([{ food: [item], pantry: [], servings: 1 }], 8)[0].quantity, expected);
}

const titles = new Set();
const summaries = new Set();
let count = 0;
for (const file of readdirSync("src/content/recipes").filter(name => name.endsWith(".md"))) {
  const slug = file.slice(0, -3);
  const html = readFileSync("dist/recipes/" + slug + "/index.html", "utf8");
  const recipe = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .map(match => JSON.parse(match[1])).find(entry => entry["@type"] === "Recipe");
  const original = Number(html.match(/data-portions="(\d+)"/)?.[1]);
  assert.ok(original >= 1 && original <= 12, slug);
  assert.equal(recipe.recipeYield, original + " 人份", slug);
  const rows = [...html.matchAll(/<strong data-name="([^"]*)" data-amount="([^"]*)" data-unit(?:="([^"]*)")?[^>]*>([^<]*)<\/strong>/g)];
  assert.equal(rows.length, recipe.recipeIngredient.length, slug);
  for (const [, name, amount, unit = "", text] of rows) {
    assert.equal(portion(name, amount, unit, original, original), text, slug);
    for (let people = 1; people <= 12; people++) {
      assert.doesNotMatch(portion(name, amount, unit, original, people), /NaN|Infinity|undefined/, slug);
      count++;
    }
  }
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), slug + " title");
  assert.ok(recipe.description && !summaries.has(recipe.description), slug + " description");
  titles.add(title);
  summaries.add(recipe.description);
}
console.log("Verified unique titles and summaries for", titles.size, "recipes and", count, "portion calculations.");
