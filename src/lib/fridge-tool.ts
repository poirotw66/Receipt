import type { Locale } from "./i18n";
import { defaultLocale, localePath, t } from "./i18n";
import { preferenceDefinitions, indexFridgeRecipes } from "./fridge.js";
import {
  getIngredientLabel,
  ingredientItems,
  type IngredientItem
} from "./taxonomy";
import { listRecipesForLocale } from "./recipe-locale";

const quickIngredientSlugs = ["egg", "tofu", "tomato", "chicken-breast", "cabbage", "mushroom"] as const;

export function buildLocalizedFridgeIngredients(locale: Locale) {
  return ingredientItems.map((item) => {
    const label = getIngredientLabel(item, locale);
    return {
      slug: item.slug,
      name: label,
      aliases: [...new Set([item.name, ...item.aliases, ...Object.values(item.labels ?? {})])]
    };
  });
}

function preferenceConfigForLocale(locale: Locale) {
  return {
    quick: { maxTime: locale === defaultLocale ? 10 : 15 },
    protein: {
      minProtein: 20,
      scenarios: ["高蛋白料理", "High-protein meals", "高たんぱく料理", "고단백 요리"]
    },
    electricPot: { equipment: ["電鍋", "Rice cooker", "炊飯器", "밥솥"] },
    airFryer: { equipment: ["氣炸鍋", "Air fryer", "エアフライヤー", "ノンフライヤー", "에어프라이어"] }
  };
}

export async function buildFridgeToolPayload(locale: Locale) {
  const recipes = await listRecipesForLocale(locale);
  const localizedIngredients = buildLocalizedFridgeIngredients(locale);
  const quickIngredients = quickIngredientSlugs
    .map((slug) => ingredientItems.find((item) => item.slug === slug))
    .filter((item): item is IngredientItem => Boolean(item))
    .map((item) => getIngredientLabel(item, locale));

  const recipeSummaries = recipes.map((recipe) => ({
    slug: recipe.slug,
    title: recipe.data.title,
    coverImage: recipe.data.coverImage,
    totalTime: recipe.data.totalTime,
    protein: recipe.data.protein ?? 0,
    difficulty: recipe.data.difficulty,
    equipment: recipe.data.equipment,
    scenarios: recipe.data.scenarios,
    ingredients: [...new Set([
      ...recipe.data.ingredients.map(item => item.name),
      // Some recipes list defining ingredients with the pantry items.
      ...recipe.data.seasonings.map(item => item.name).filter(name =>
        /松露|起司|雞蛋|牛奶|鮮奶油|優格|菇類|紅蘿蔔|^番茄$|cheese|truffle|^eggs?$|^milk$|heavy cream|yogurt|mushroom|carrot|^tomato$|トリュフ|チーズ|牛乳|生クリーム|ヨーグルト|^卵$|きのこ|にんじん|^トマト$|트러플|치즈|^계란$|우유|생크림|요거트|버섯|당근|^토마토$/i.test(name)
      )
    ])]
  }));

  const preferences = preferenceDefinitions.map((item) => ({
    key: item.key,
    label: t(locale, `fridge.pref.${item.key}`)
  }));

  return {
    locale,
    recipeBasePath: localePath(locale, "/recipes").replace(/\/$/, ""),
    ...indexFridgeRecipes(localizedIngredients, recipeSummaries),
    preferences,
    preferenceConfig: preferenceConfigForLocale(locale),
    quickIngredients,
    strings: {
      count: t(locale, "fridge.count"),
      filteredOut: t(locale, "fridge.filteredOut"),
      saveError: t(locale, "fridge.saveError"),
      saved: t(locale, "fridge.saved"),
      removed: t(locale, "fridge.removed"),
      minutes: t(locale, "fridge.minutes"),
      protein: t(locale, "fridge.protein"),
      matched: t(locale, "fridge.matched"),
      missing: t(locale, "fridge.missing"),
      noMatch: t(locale, "fridge.noMatch"),
      noMissing: t(locale, "fridge.noMissing"),
      summaryIdentified: t(locale, "fridge.summaryIdentified"),
      summaryNone: t(locale, "fridge.summaryNone"),
      summaryUnresolved: t(locale, "fridge.summaryUnresolved"),
      summaryPrefs: t(locale, "fridge.summaryPrefs"),
      errorEmpty: t(locale, "fridge.errorEmpty"),
      noResultsUnresolved: t(locale, "fridge.noResultsUnresolved"),
      noResultsDefault: t(locale, "fridge.noResultsDefault")
    }
  };
}
