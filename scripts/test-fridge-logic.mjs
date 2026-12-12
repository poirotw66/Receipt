import assert from "node:assert/strict";

import ingredients from "../src/data/ingredients.json" with { type: "json" };
import {
  createIngredientLookup,
  filterFridgeMatches,
  indexFridgeRecipes,
  preferenceDefinitions,
  rankRecipesForFridge,
  resolveInputIngredients,
  splitIngredientInput,
  summarizeMatches
} from "../src/lib/fridge.js";

const ingredientLookup = createIngredientLookup(ingredients);

const recipeFixtures = [
  {
    slug: "tofu-scrambled-eggs",
    title: "豆腐炒蛋",
    ingredients: ["雞蛋", "豆腐", "青蔥"],
    ingredientSlugs: ["egg", "tofu"],
    scenarios: ["一人料理", "10 分鐘料理"],
    equipment: ["平底鍋"],
    totalTime: 12,
    protein: 24
  },
  {
    slug: "tomato-egg-rice",
    title: "番茄雞蛋飯",
    ingredients: ["白飯", "雞蛋", "番茄"],
    ingredientSlugs: ["rice", "egg", "tomato"],
    scenarios: ["10 分鐘料理"],
    equipment: ["平底鍋"],
    totalTime: 15,
    protein: 19
  },
  {
    slug: "steamed-chicken-bento",
    title: "電鍋雞胸便當菜",
    ingredients: ["雞胸肉", "青花菜", "紅蘿蔔"],
    ingredientSlugs: ["chicken-breast", "broccoli"],
    scenarios: ["高蛋白料理", "便當菜"],
    equipment: ["電鍋"],
    totalTime: 20,
    protein: 34
  }
];

const slugToName = { egg: "雞蛋", tofu: "豆腐", tomato: "番茄", "chicken-breast": "雞胸肉" };
const enLookup = createIngredientLookup([{ slug: "egg", name: "Eggs", aliases: ["Egg", "Eggs"] }]);
const enEgg = resolveInputIngredients(["Eggs"], enLookup);
assert.equal(enEgg.matched[0]?.slug, "egg");

const split = splitIngredientInput("雞蛋、豆腐\n番茄");
assert.deepEqual(split, ["雞蛋", "豆腐", "番茄"]);

const resolved = resolveInputIngredients(["蛋", "豆腐"], ingredientLookup);
assert.deepEqual(
  resolved.matched.map((item) => item.slug),
  ["egg", "tofu"]
);
assert.deepEqual(resolved.unresolved, []);

const rankedQuick = rankRecipesForFridge(recipeFixtures, resolved.matched, ["quick"], {
  slugToName,
  preferenceConfig: {
    quick: { maxTime: 15, scenarios: ["10 分鐘料理"] }
  }
});
assert.equal(rankedQuick[0]?.slug, "tofu-scrambled-eggs");

const rankedProtein = rankRecipesForFridge(
  recipeFixtures,
  resolveInputIngredients(["雞胸肉"], ingredientLookup).matched,
  ["protein", "electricPot"],
  {
    slugToName,
    preferenceConfig: {
      protein: { minProtein: 20, scenarios: ["高蛋白料理"] },
      electricPot: { equipment: ["電鍋"] }
    }
  }
);

const rankedEn = rankRecipesForFridge(recipeFixtures, enEgg.matched, [], { slugToName });
assert.ok(rankedEn.some((item) => item.slug === "tofu-scrambled-eggs"));
assert.ok(rankedEn.some((item) => item.slug === "tomato-egg-rice"));
assert.equal(rankedProtein[0]?.slug, "steamed-chicken-bento");
assert.deepEqual(preferenceDefinitions.map((item) => item.key), ["quick", "protein", "electricPot", "airFryer"]);

const summary = summarizeMatches(resolved.matched, [], ["quick"]);
assert.match(summary, /已辨識食材：雞蛋、豆腐/);
assert.match(summary, /偏好：10 分鐘/);

const fridgeTokens = splitIngredientInput("半顆高麗菜、雞蛋２顆；1/2盒豆腐/洋蔥、小番茄、油豆腐、雞腿肉塊、蛋、蛋糕");
const fridgeInput = resolveInputIngredients(fridgeTokens, ingredientLookup);
assert.deepEqual(fridgeInput.matched.map((item) => item.slug), [
  "cabbage", "egg", "tofu", "onion", "cherry-tomato", "fried-tofu", "chicken-thigh"
]);
assert.deepEqual(fridgeInput.unresolved, ["蛋糕"]);
assert.equal(resolveInputIngredients(["雞蛋 豆腐"], ingredientLookup).matched.length, 2);
assert.equal(resolveInputIngredients(["eggplant"], enLookup).matched.length, 0);
assert.equal(resolveInputIngredients(["2 EGGS"], enLookup).matched[0].slug, "egg");

const indexed = indexFridgeRecipes(ingredients, [
  { ...recipeFixtures[0], slug: "stew", ingredients: ["雞蛋", "板豆腐", "高湯"], totalTime: 9 },
  { ...recipeFixtures[0], slug: "egg", ingredients: ["雞蛋"], totalTime: 20 },
  { ...recipeFixtures[0], slug: "soup", ingredients: ["雞蛋", "板豆腐", "高湯", "鮮奶油"], totalTime: 11 }
]);
const matches = rankRecipesForFridge(indexed.recipes, resolved.matched, ["quick", "protein"]);
assert.deepEqual(matches.map((recipe) => recipe.slug), ["egg", "stew", "soup"]);
assert.deepEqual(matches[1].missingIngredients, ["高湯"]);
assert.deepEqual(matches[1].matchedIngredientNames, ["雞蛋", "板豆腐"]);
assert.deepEqual(filterFridgeMatches(matches, 0).map((recipe) => recipe.slug), ["egg"]);
assert.equal(filterFridgeMatches(matches, 1).length, 2);
assert.deepEqual(filterFridgeMatches(matches, 1, 2).map((recipe) => recipe.slug), ["stew"]);
assert.equal(filterFridgeMatches(matches, 0, 2).length, 0);
const withStock = resolveInputIngredients(["雞蛋", "豆腐", "高湯"], createIngredientLookup(indexed.ingredients));
assert.equal(filterFridgeMatches(rankRecipesForFridge(indexed.recipes, withStock.matched), 0).length, 2);
const japanese = rankRecipesForFridge([{ ...indexed.recipes[0], equipment: ["電気炊飯器"] }], resolved.matched, ["electricPot"], {
  preferenceConfig: { electricPot: { equipment: ["炊飯器"] } },
  preferenceLabels: { electricPot: "炊飯器" }
});
assert.deepEqual(japanese[0].matchedPreferences, ["炊飯器"]);

console.log("Fridge matching logic passed.");
