const normalizeText = (value) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

export const splitIngredientInput = (value) =>
  value.split(/[,，、;；\n]+|(?<!\d)\/|\/(?!\d)/).map((item) => item.trim()).filter(Boolean);

const extraNames = {
  egg: ["egg", "eggs", "계란"],
  tomato: ["蕃茄", "tomatoes"],
  "cherry-tomato": ["小蕃茄", "cherry tomato"],
  tofu: ["firm tofu", "soft tofu", "silken tofu", "木綿豆腐", "絹ごし豆腐"],
  "chicken-thigh": ["雞腿肉塊", "boneless chicken thigh"],
  rice: ["隔夜飯", "冷飯", "cooked white rice", "ご飯（白米）"],
  scallion: ["scallions", "green onion", "青ねぎ", "青ネギ"],
  mushroom: ["mushroom"],
  cabbage: ["包心菜", "甘藍"],
  garlic: ["蒜"],
  onion: ["onions"]
};

// Keep aliases exact. A substring match turns 洋蔥 into 蔥 and eggplant into egg.
export function createIngredientLookup(ingredients) {
  const lookup = new Map();
  for (const ingredient of ingredients) {
    for (const alias of ingredient.aliases ?? []) lookup.set(normalizeText(alias), ingredient);
  }
  for (const ingredient of ingredients) {
    for (const alias of extraNames[ingredient.slug] ?? []) lookup.set(normalizeText(alias), ingredient);
  }
  for (const ingredient of ingredients) lookup.set(normalizeText(ingredient.name), ingredient);
  return lookup;
}

// Retain ingredients outside the site taxonomy so a partial match cannot hide a missing item.
export function indexFridgeRecipes(ingredients, recipes) {
  const lookup = createIngredientLookup(ingredients);
  const indexed = recipes.map(({ ingredients: names, ...recipe }) => {
    const ingredientNames = {};
    for (const name of names) {
      const key = normalizeText(name);
      if (!lookup.has(key)) lookup.set(key, { slug: "local-" + key, name });
      const { slug } = lookup.get(key);
      ingredientNames[slug] = ingredientNames[slug] ? [ingredientNames[slug], name].join(" / ") : name;
    }
    return { ...recipe, ingredientSlugs: Object.keys(ingredientNames), ingredientNames };
  });
  return { recipes: indexed, ingredients: [...new Set(lookup.values())] };
}

const quantity = "(?:[0-9]+(?:[./][0-9]+)?|[一二兩三四五六七八九十半]+) *(?:公斤|公克|克|顆|個|塊|根|把|盒|包|片|條|斤|匙|碗|杯|張|g|kg)?";
const before = new RegExp("^" + quantity + " *");
const after = new RegExp(" *" + quantity + "$");

export const resolveInputIngredients = (tokens, lookup) => {
  const matched = new Map();
  const unresolved = new Set();
  const find = (key) => lookup.get(key) ?? lookup.get(key.replace(before, "").replace(after, "").trim());
  for (const token of tokens) {
    const key = normalizeText(token);
    if (!key) continue;
    const exact = find(key);
    const parts = !exact && /[\u3400-\u9fff]/.test(key) ? key.split(" ").map(find) : [exact];
    if (parts.every(Boolean)) {
      for (const ingredient of parts) matched.set(ingredient.slug, ingredient);
    } else {
      unresolved.add(token);
    }
  }
  return { matched: [...matched.values()], unresolved: [...unresolved] };
};

const preferenceMatchers = {
  quick: (recipe) => recipe.totalTime <= 10,
  protein: (recipe) => (recipe.protein ?? 0) >= 20 || recipe.scenarios.includes("高蛋白料理"),
  electricPot: (recipe) => recipe.equipment.includes("電鍋"),
  airFryer: (recipe) => recipe.equipment.includes("氣炸鍋")
};

export const preferenceDefinitions = [
  { key: "quick", label: "10 分鐘", matcher: preferenceMatchers.quick },
  { key: "protein", label: "高蛋白", matcher: preferenceMatchers.protein },
  { key: "electricPot", label: "電鍋", matcher: preferenceMatchers.electricPot },
  { key: "airFryer", label: "氣炸鍋", matcher: preferenceMatchers.airFryer }
];

export const preferenceMatchesRecipe = (recipe, preferenceKey, config) => {
  if (!config || !preferenceKey) {
    return false;
  }

  const rule = config[preferenceKey];
  if (!rule) {
    return false;
  }

  if (rule.maxTime !== undefined && recipe.totalTime <= rule.maxTime) {
    return true;
  }
  if (rule.minProtein !== undefined && (recipe.protein ?? 0) >= rule.minProtein) {
    return true;
  }
  if (rule.scenarios?.some((scenario) => recipe.scenarios?.includes(scenario))) {
    return true;
  }
  if (rule.equipment?.some((tool) => recipe.equipment?.some((label) => normalizeText(label).includes(normalizeText(tool))))) {
    return true;
  }

  return false;
};

export const scoreRecipeForFridge = (
  recipe,
  matchedIngredients,
  selectedPreferences = [],
  options = {}
) => {
  const { preferenceConfig, preferenceLabels } = options;
  const recipeSlugs = recipe.ingredientSlugs ?? [];
  const useSlugs = recipeSlugs.length > 0;
  const matchedSlugs = new Set(matchedIngredients.map((item) => item.slug));

  const matchedOnRecipe = matchedIngredients.filter((ingredient) =>
    useSlugs ? recipeSlugs.includes(ingredient.slug) : recipe.ingredients?.includes(ingredient.name)
  );
  const matchedIngredientNames = matchedOnRecipe.map((item) => recipe.ingredientNames?.[item.slug] ?? item.name);

  const slugToName = options.slugToName ?? {};
  const missingIngredients = useSlugs
    ? recipeSlugs
        .filter((slug) => !matchedSlugs.has(slug))
        .map((slug) => recipe.ingredientNames?.[slug] ?? slugToName[slug] ?? slug)
    : (recipe.ingredients ?? []).filter((item) => !matchedIngredientNames.includes(item));

  const matchedPreferences = selectedPreferences
    .filter((key) => {
      if (preferenceConfig) {
        return preferenceMatchesRecipe(recipe, key, preferenceConfig);
      }
      const definition = preferenceDefinitions.find((item) => item.key === key);
      return definition?.matcher(recipe) ?? false;
    })
    .map((key) => preferenceLabels?.[key] ?? preferenceDefinitions.find((item) => item.key === key)?.label ?? key);

  const score =
    matchedIngredientNames.length * 100 -
    missingIngredients.length * 12 +
    matchedPreferences.length * 18 -
    recipe.totalTime;

  return {
    ...recipe,
    matchedIngredientNames,
    missingIngredients,
    matchedPreferences,
    score
  };
};

export const filterFridgeMatches = (matches, maxMissing = Infinity, requiredPreferences = 0) =>
  matches.filter((recipe) =>
    recipe.missingIngredients.length <= maxMissing &&
    recipe.matchedPreferences.length >= requiredPreferences
  );

export const rankRecipesForFridge = (recipes, matchedIngredients, selectedPreferences = [], options = {}) =>
  recipes
    .map((recipe) => scoreRecipeForFridge(recipe, matchedIngredients, selectedPreferences, options))
    .filter((recipe) => recipe.matchedIngredientNames.length > 0)
    .sort((left, right) =>
      Number(left.missingIngredients.length > 0) - Number(right.missingIngredients.length > 0) ||
      right.score - left.score ||
      right.matchedIngredientNames.length - left.matchedIngredientNames.length ||
      left.missingIngredients.length - right.missingIngredients.length ||
      left.totalTime - right.totalTime
    );

export const summarizeMatches = (matchedIngredients, unresolvedIngredients, selectedPreferences = []) => {
  const matchedLabel = matchedIngredients.length > 0
    ? matchedIngredients.map((item) => item.name).join("、")
    : "沒有命中食材";
  const unresolvedLabel = unresolvedIngredients.length > 0
    ? `，未辨識：${unresolvedIngredients.join("、")}`
    : "";
  const preferenceLabel = selectedPreferences.length > 0
    ? `，偏好：${preferenceDefinitions
        .filter((item) => selectedPreferences.includes(item.key))
        .map((item) => item.label)
        .join("、")}`
    : "";

  return `已辨識食材：${matchedLabel}${unresolvedLabel}${preferenceLabel}`;
};
