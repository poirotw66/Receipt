import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = path => readFileSync(`dist${path}index.html`, "utf8");
const guides = JSON.parse(readFileSync("src/data/kitchen-guides.json", "utf8"));
const sitemap = readFileSync("dist/sitemap-pages.xml", "utf8");
const home = html("/");
const titles = new Map();
for (const {path, recipes, comparisons = [], ingredients} of guides) {
  const page = html(path);
  assert.ok(home.includes(`href="${path}"`));
  assert.ok(sitemap.includes(`https://recipe.bloss0m.com${path}</loc>`));
  assert.ok(page.includes(`rel="canonical" href="https://recipe.bloss0m.com${path}"`));
  assert.doesNotMatch(page, /name="robots"[^>]*noindex/);
  for (const lang of ["en", "ja", "ko"]) assert.ok(!page.includes(`/${lang}${path}`));
  for (const ingredient of ingredients) {
    const ingredientPath = `/ingredients/${ingredient}/`;
    assert.ok(page.includes(`href="${ingredientPath}"`), path + ingredient);
    assert.ok(html(ingredientPath).includes(`href="${path}"`), ingredientPath + path);
  }
  for (const slug of [...recipes, ...comparisons]) {
    assert.ok(page.includes(`href="/recipes/${slug}/"`));
    const recipe = html(`/recipes/${slug}/`);
    assert.ok(recipe.includes(`href="${path}"`), slug);
    const source = readFileSync(`src/content/recipes/${slug}.md`, "utf8");
    const title = JSON.parse(source.match(/^searchTitle: (.+)$/m)[1]);
    const description = JSON.parse(source.match(/^description: (.+)$/m)[1]);
    assert.ok(recipe.includes(`<title>${title}｜`), slug);
    assert.ok(recipe.includes(`name="description" content="${description}"`), slug);
    assert.ok(recipe.includes(`property="og:title" content="${title}｜`), slug);
    assert.ok(!titles.has(title) || titles.get(title) === slug, title);
    titles.set(title, slug);
  }
}
assert.ok(html("/ingredients/egg/").includes('class="more-recipes"'));
const mealPlan = html("/guides/cabbage-five-meals/");
assert.match(mealPlan, /data-total="760"/);
assert.deepEqual(Array.from(mealPlan.matchAll(/<strong[^>]*>高麗菜 (\d+) 公克/g), m => +m[1]), [250, 200, 150, 100, 60]);
const fridgeLink = mealPlan.match(/href="(\/tools\/fridge-recipe\/\?ingredients=[^"]+)"/);
assert.ok(fridgeLink);
const fridge = new URL(fridgeLink[1], "https://recipe.bloss0m.com");
assert.equal(fridge.searchParams.get("ingredients"), "高麗菜,雞蛋,豆腐");
assert.equal(fridge.hash, "#fridge-results");
const soup = html("/recipes/fridge-bottom-soup-noodles/");
const soupRecipe = [...soup.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
  .map(match => JSON.parse(match[1])).find(item => item["@type"] === "Recipe");
assert.equal(soupRecipe.recipeIngredient.filter(item => item.includes("600")).length, 1);

for (const [slug, expected] of [
  ["garlic-tomato-tofu-eggs", ["6顆", "450克", "3顆"]],
  ["high-protein-egg-white-stirfry", ["540克", "1.5條"]],
  ["bento-stir-fried-cabbage", ["750公克", "9瓣"]]
]) {
  const path = `/recipes/${slug}/`;
  const recipe = html(path);
  assert.ok(!recipe.includes("PUBLIC_ADSENSE_CLIENT"));
  const lists = recipe.match(/<details name="batch"[^>]*>[\s\S]*?<\/details>/g);
  assert.equal(lists?.length, 3);
  for (const amount of [...expected, "少許"]) assert.ok(lists[1].includes(`>${amount}<`), amount);
  const schema = [...recipe.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .map(match => JSON.parse(match[1])).find(item => item["@type"] === "Recipe");
  assert.equal(schema.recipeYield, "1 人份");
  for (const step of schema.recipeInstructions) assert.ok(recipe.replace(/<script[\s\S]*?<\/script>/g, "").includes(step.text));
  assert.ok(!html(`/en${path}`).includes('name="batch"'));
}
assert.ok(!html("/recipes/ten-minute-udon-soup/").includes('name="batch"'));
console.log("Kitchen guide links, batch quantities and recipe schema passed.");
