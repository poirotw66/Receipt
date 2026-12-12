import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { suggestMeals } from "../src/lib/suggest-meals.js";

const sample = (slug, ingredient, minutes, category = "飯") =>
  ({ slug, core: [ingredient], minutes, category });
const meals = [sample("liked","雞蛋",15),sample("seen","番茄",8),
  sample("a","番茄",8),sample("b","雞蛋",20),sample("c","青蔥",6),sample("d","雞蛋",30,"湯")];
const state = {saved:["liked","gone"],recent:["seen","liked"],paused:false};
const ids = results => results.map(row => row.meal.slug);
assert.deepEqual(ids(suggestMeals(meals,state)),["b","d","a"]);
assert.deepEqual(ids(suggestMeals(meals,state,15)),["a"]);
assert.deepEqual(ids(suggestMeals(meals,{...state,paused:true})),["b","d"]);
assert.deepEqual(suggestMeals(meals,{saved:[],recent:["seen"],paused:true}),[]);
assert.match(suggestMeals(meals,state)[0].reason,/收藏.*雞蛋/);
assert.match(suggestMeals(meals,state,15)[0].reason,/最近看過.*番茄/);

const read = path => readFileSync(path,"utf8");
const trials = JSON.parse(read("src/data/kitchen-trials.json"));
const catalog = JSON.parse(read("dist/recipe-library.json"));
const editorial = read("dist/editorial/index.html");
assert.ok(Object.keys(trials).length >= 10);
assert.ok(read("dist/index.html").includes('id="suggested-meals"'));
assert.ok(!read("dist/en/index.html").includes('id="suggested-meals"'));
for (const [slug,[question,method]] of Object.entries(trials)) {
  const page = read("dist/recipes/" + slug + "/index.html");
  assert.ok(editorial.includes("/recipes/" + slug + "/#trial"));
  assert.ok(page.includes(question) && page.includes(method) && page.includes('data-trial="'+slug+'"'));
  assert.ok(page.includes("待試做") && page.includes("尚無本站試做紀錄"));
  assert.ok(page.includes("原始照片檔名") && page.includes("步驟 1 耗時"));
}
let coverage = 0;
for (const meal of catalog) {
  const page = read("dist/recipes/"+meal.slug+"/index.html");
  assert(page.includes("製作食譜分享圖卡") && page.includes("utm_campaign=recipe_card") && page.includes("1080 × 1620"),meal.slug);
  assert.equal(page.includes("打包紀錄與照片"),Object.hasOwn(trials,meal.slug));
  assert(!/data-ad-slot="100000000[12]"/.test(page));
  const results = suggestMeals(catalog,{ saved:[meal.slug],recent:[],paused:false });
  if (results.length) coverage++;
  assert.equal(new Set(ids(results)).size,results.length);
  for (const {meal:other} of results) {
    assert.notEqual(meal.slug, other.slug);
    assert.ok(meal.core.some(x => other.core.includes(x)));
  }
}
console.log("Trial sheets and recommendation checks passed. Single-save coverage", coverage, "/",catalog.length);
