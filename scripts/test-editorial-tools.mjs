import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import ts from "typescript";
import { createIngredientLookup, resolveInputIngredients, rankRecipesForFridge } from "../src/lib/fridge.js";

const read = path => readFileSync(path, "utf8");
const root = "https://recipe.bloss0m.com";
const html = path => read("dist" + path + "index.html");
const sitemap = read("dist/sitemap-pages.xml");
for (const path of ["/editorial/", "/weekly-menu/"]) {
  assert.ok(sitemap.includes(root + path + "</loc>"));
  const page = html(path);
  assert.ok(page.includes('rel="canonical" href="' + root + path + '"'));
  assert.ok(html("/").includes('href="' + path + '"'));
  assert.doesNotMatch(page, /name="robots"[^>]*noindex/);
}
assert.ok(html("/about/").includes('id="author"'));
assert.match(html("/editorial/"), /AI 生成草稿/);
assert.match(html("/privacy-policy/"), /本機儲存/);
const data = JSON.parse(html("/tools/fridge-recipe/").match(/<script[^>]*id="fridge-tool-data"[^>]*>(.*?)<\/script>/s)[1]);
const { matched } = resolveInputIngredients(["雞蛋", "豆腐", "番茄"], createIngredientLookup(data.ingredients));
const ranked = rankRecipesForFridge(data.recipes, matched);
assert.equal(ranked[0].slug, "garlic-tomato-tofu-eggs");
const roll = ranked.find(r => r.slug === "dh-truffle-cheese-egg-roll");
assert.ok(roll.missingIngredients.some(s => s.includes("起司")));
assert.ok(roll.missingIngredients.some(s => s.includes("松露")));
const quick = html("/quick-meals/");
for (const id of ["rice", "greens", "salad"]) {
  assert.ok(quick.includes(`href="#${id}"`) && quick.includes(`id="${id}"`), id);
}
let checked = 0;
for (const prefix of ["", "/en", "/ja", "/ko"]) {
  for (const dir of readdirSync("dist" + prefix + "/recipes", { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const path = prefix + "/recipes/" + dir.name + "/";
    const page = html(path);
    if (!prefix) {
      for (const id of ["ingredients", "method", "tips"]) {
        assert.ok(page.includes(`href="#${id}"`) && page.includes(`id="${id}"`), path);
      }
      const recipe = [...page.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
        .map(match => JSON.parse(match[1])).find(entry => entry["@type"] === "Recipe");
      const list = page.match(/<form[^>]*class="cook-progress"[^>]*>(.*?)<\/form>/s)?.[1];
      assert.ok(list?.includes('type="reset"'), path);
      assert.equal(list.match(/type="checkbox"/g)?.length, recipe.recipeInstructions.length, path);
      for (const { position } of recipe.recipeInstructions) {
        assert.ok(list.includes(`id="step-${position}"`) && list.includes(`aria-label="完成第 ${position} 步"`), path);
      }
    }
    const credit = page.match(/<aside[^>]*data-recipe-credit[^>]*>[\s\S]*?<\/aside>/)?.[0];
    assert.ok(credit, path);
    assert.ok(credit.includes('href="' + prefix + '/about/"'), path);
    assert.ok(credit.includes(encodeURIComponent(root + path)), path);
    assert.match(credit, /AI/);
    const schema = [...page.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
      .map(match => JSON.parse(match[1])).find(s => s["@type"] === "Recipe");
    assert.ok(credit.includes(schema.author.name) && credit.includes(schema.dateModified), path);
    if (!prefix) {
      assert.ok(credit.includes('href="/editorial/"'));
      assert.ok(page.includes('href="/weekly-menu/?recipe=' + dir.name + '"'), path);
    }
    checked++;
  }
}
assert.ok(checked > 0);
const js = ts.transpile(read("src/lib/fridge-indexing.ts"), { module: ts.ModuleKind.ESNext });
const { applyFridgeQueryRobots } = await import("data:text/javascript," + encodeURIComponent(js));
for (const [path, excluded] of [
  ["/weekly-menu/", false], ["/weekly-menu/?recipe=test", true], ["/weekly-menu/?utm_source=test", false],
  ["/tools/fridge-recipe/?missing=0", true], ["/tools/fridge-recipe/?strict=1", true],
  ["/tools/fridge-recipe/?ingredients=egg", true], ["/recipes/?recipe=test", false]
]) {
  const result = applyFridgeQueryRobots(new Response("ok"), new URL(path, root));
  assert.equal(result.headers.get("X-Robots-Tag"), excluded ? "noindex, follow" : null);
}
assert.ok(JSON.parse(read("wrangler.jsonc")).assets.run_worker_first.includes("/weekly-menu/*"));
console.log("Editorial credits, correction links and tool entry points verified on", checked, "recipes.");
