import {
  createIngredientLookup, filterFridgeMatches, rankRecipesForFridge, resolveInputIngredients, splitIngredientInput
} from "../lib/fridge.js";

const fridgeForm = document.querySelector("[data-fridge-form]");
const fridgeInput = document.querySelector("[data-fridge-input]");
const fridgeError = document.querySelector("[data-fridge-error]");
const fridgeEmptyState = document.querySelector("[data-fridge-empty]");
const fridgeNoResults = document.querySelector("[data-fridge-no-results]");
const fridgeResults = document.querySelector("[data-fridge-results]");
const fridgeClearButton = document.querySelector("[data-fridge-clear]");
const fridgeSummaryCopy = document.querySelector("[data-result-summary-copy]");
const fridgeNoResultCopy = document.querySelector("[data-no-result-copy]");
const fridgeResultGrid = document.querySelector("[data-result-grid]");
const fridgeLowHitHint = document.querySelector("[data-fridge-low-hit]");
const quickIngredientButtons = document.querySelectorAll("[data-quick-ingredient]");
const preferenceButtons = document.querySelectorAll("[data-preference]");
const dataElement = document.querySelector("#fridge-tool-data");

const toolData = JSON.parse(dataElement.textContent);
const ui = toolData.strings;
const selectedPreferences = new Set();
const ingredientLookup = createIngredientLookup(toolData.ingredients);
const preferenceLabels = Object.fromEntries(toolData.preferences.map((item) => [item.key, item.label]));
const missing = document.querySelector("[data-fridge-missing]");
const strict = document.querySelector("[data-fridge-strict]");
const reset = document.querySelector("[data-fridge-reset]");
const more = document.querySelector("[data-fridge-more]");
const feedback = document.querySelector("[data-fridge-feedback]");
const save = document.querySelector("[data-fridge-save]");
const restore = document.querySelector("[data-fridge-restore]");
const forget = document.querySelector("[data-fridge-forget]");
const storageKey = "bloom-fridge-v1-" + toolData.locale;
const listJoin = (items) => items.join(toolData.locale === "en" ? ", " : "、");
let results = [];
let visible = 0;

function syncForm() {
  const inputs = splitIngredientInput(fridgeInput.value);
  fridgeClearButton.hidden = !fridgeInput.value && !selectedPreferences.size && !missing.value && !strict.checked;
  const active = resolveInputIngredients(inputs, ingredientLookup).matched;
  for (const button of [...preferenceButtons, ...quickIngredientButtons]) {
    const pressed = button.dataset.preference
      ? selectedPreferences.has(button.dataset.preference)
      : active.some((item) => item.name === button.dataset.quickIngredient);
    button.setAttribute("aria-pressed", String(pressed));
    button.classList.toggle("chip-active", pressed);
  }
  fridgeError.hidden = true;
  fridgeInput.removeAttribute("aria-invalid");
  feedback.textContent = "";
}

function renderRecipeCard(recipe) {
  const article = document.createElement("article");
  article.className = "card recipe-card fridge-result-card";
  if (document.documentElement.lang === "zh-Hant") article.dataset.saveCard = recipe.slug;
  const link = document.createElement("a");
  link.className = "recipe-card__link";
  link.href = toolData.recipeBasePath + "/" + encodeURIComponent(recipe.slug) + "/";
  article.append(link);
  const image = document.createElement("div");
  image.className = "recipe-image";
  if (recipe.coverImage) {
    const img = new Image(800, 600);
    img.alt = "";
    img.loading = "lazy";
    if (recipe.coverImage === "/images/recipes/" + recipe.slug + ".webp") {
      img.srcset = "/thumbs/" + recipe.slug + ".webp 400w, " + recipe.coverImage + " 800w";
      img.sizes = "(max-width: 510px) 90vw, 265px";
    }
    img.src = recipe.coverImage;
    image.append(img);
  }
  const body = document.createElement("div");
  body.className = "card-body";
  link.append(image, body);
  function line(tag, text, className = "") {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    body.append(element);
  }
  line("h3", recipe.title);
  line("p", [
    recipe.totalTime + " " + ui.minutes, ...recipe.equipment, recipe.difficulty,
    recipe.protein ? ui.protein + " " + recipe.protein + "g" : ""
  ].filter(Boolean).join(" · "));
  line("p", ui.matched + " · " + listJoin(recipe.matchedIngredientNames));
  if (recipe.missingIngredients.length) {
    line("p", ui.missing + " " + recipe.missingIngredients.length + " · " + listJoin(recipe.missingIngredients));
  } else {
    line("p", ui.noMissing, "fridge-ready");
  }
  if (recipe.matchedPreferences.length) line("p", listJoin(recipe.matchedPreferences), "fridge-ready");
  if (toolData.locale === "zh-TW") {
    const menu = document.createElement("a");
    menu.className = "menu-link";
    menu.href = "/weekly-menu/?recipe=" + encodeURIComponent(recipe.slug);
    menu.rel = "nofollow";
    menu.textContent = "排入一週菜單";
    menu.setAttribute("aria-label", "將「" + recipe.title + "」排入一週菜單");
    article.append(menu);
  }
  return article;
}

function showMore() {
  const batch = results.slice(visible, visible + 6).map(renderRecipeCard);
  fridgeResultGrid.append(...batch);
  if (visible > 0) batch[0]?.querySelector("a")?.focus({ preventScroll: true });
  visible += batch.length;
  more.hidden = visible >= results.length;
}

function state() {
  return {
    ingredients: fridgeInput.value.trim(),
    preferences: [...selectedPreferences].join(","),
    missing: missing.value,
    strict: strict.checked ? "1" : ""
  };
}

function syncUrl() {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(state())) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (!fridgeInput.value && url.hash === "#fridge-results") url.hash = "";
  window.history.replaceState(window.history.state, "", url);
}

function applyState(value) {
  fridgeInput.value = String(value.ingredients ?? "").slice(0, 500);
  selectedPreferences.clear();
  for (const item of String(value.preferences ?? "").split(",")) {
    if (Object.hasOwn(preferenceLabels, item)) selectedPreferences.add(item);
  }
  missing.value = ["0", "1", "2"].includes(value.missing) ? value.missing : "";
  strict.checked = value.strict === "1";
  syncForm();
}

function valid() {
  if (splitIngredientInput(fridgeInput.value).length) return true;
  fridgeError.hidden = false;
  fridgeInput.setAttribute("aria-invalid", "true");
  fridgeInput.focus();
  return false;
}

function search(track = true, scroll = true) {
  syncForm();
  if (!valid()) return;
  const tokens = splitIngredientInput(fridgeInput.value);
  const { matched, unresolved } = resolveInputIngredients(tokens, ingredientLookup);
  const summary = [
    matched.length ? ui.summaryIdentified + " · " + listJoin(matched.map((item) => item.name)) : ui.summaryNone,
    unresolved.length ? ui.summaryUnresolved + " · " + listJoin(unresolved) : "",
    selectedPreferences.size ? ui.summaryPrefs + " · " + listJoin([...selectedPreferences].map((key) => preferenceLabels[key])) : ""
  ].filter(Boolean).join(" / ");
  const options = { preferenceConfig: toolData.preferenceConfig, preferenceLabels };
  const allMatches = rankRecipesForFridge(toolData.recipes, matched, [...selectedPreferences], options);
  results = filterFridgeMatches(
    allMatches,
    missing.value ? Number(missing.value) : Infinity,
    strict.checked ? selectedPreferences.size : 0
  );
  if (track) {
    window.bloomTrack?.("fridge_search", {
      ingredient_count: tokens.length,
      matched_ingredient_count: matched.length,
      unresolved_ingredient_count: unresolved.length,
      preference_count: selectedPreferences.size,
      result_count: results.length
    });
  }
  fridgeEmptyState.hidden = true;
  fridgeNoResults.hidden = results.length > 0;
  fridgeResults.hidden = !results.length;
  fridgeLowHitHint.hidden = !results.length || results.length >= 3;
  fridgeResultGrid.replaceChildren();
  visible = 0;
  if (results.length) {
    fridgeSummaryCopy.textContent = ui.count.replace("{n}", results.length) + " · " + summary;
    showMore();
  } else {
    reset.hidden = !allMatches.length;
    const reason = allMatches.length ? ui.filteredOut : (unresolved.length ? ui.noResultsUnresolved : ui.noResultsDefault);
    fridgeNoResultCopy.textContent = summary + " / " + reason;
  }
  syncUrl();
  if (scroll) document.querySelector("[data-fridge-results-anchor]").scrollIntoView({ block: "start" });
}

function changed() {
  syncForm();
  if (!fridgeEmptyState.hidden) return;
  if (splitIngredientInput(fridgeInput.value).length) search(false, false);
  else clearResults();
}

function clearResults(updateUrl = true) {
  fridgeEmptyState.hidden = false;
  fridgeNoResults.hidden = fridgeResults.hidden = fridgeLowHitHint.hidden = true;
  fridgeResultGrid.replaceChildren();
  if (updateUrl) syncUrl();
}

fridgeInput.addEventListener("input", () => {
  syncForm();
  if (!fridgeEmptyState.hidden) clearResults(false);
});
fridgeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  search();
});
fridgeClearButton.addEventListener("click", () => {
  applyState({});
  clearResults();
  fridgeInput.focus();
});
more.addEventListener("click", showMore);
reset.addEventListener("click", () => {
  missing.value = "";
  strict.checked = false;
  search();
});
missing.addEventListener("change", changed);
strict.addEventListener("change", changed);
for (const button of preferenceButtons) {
  button.addEventListener("click", () => {
    const key = button.dataset.preference;
    if (selectedPreferences.has(key)) selectedPreferences.delete(key);
    else selectedPreferences.add(key);
    changed();
  });
}
for (const button of quickIngredientButtons) {
  button.addEventListener("click", () => {
    const ingredient = button.dataset.quickIngredient;
    const current = splitIngredientInput(fridgeInput.value);
    if (button.getAttribute("aria-pressed") === "true") {
      fridgeInput.value = listJoin(current.flatMap((token) => {
        const { matched } = resolveInputIngredients([token], ingredientLookup);
        return matched.some((item) => item.name === ingredient)
          ? matched.filter((item) => item.name !== ingredient).map((item) => item.name)
          : [token];
      }));
    } else {
      fridgeInput.value = listJoin([...current, ingredient]);
    }
    changed();
  });
}
for (const button of document.querySelectorAll("[data-fridge-quick-search]")) {
  button.addEventListener("click", () => {
    applyState({ ingredients: button.dataset.fridgeQuickSearch });
    search();
  });
}

function storageAction(action) {
  try {
    action?.();
    restore.hidden = forget.hidden = !localStorage.getItem(storageKey);
  } catch {
    feedback.textContent = ui.saveError;
  }
}
save.addEventListener("click", () => {
  if (!valid()) return;
  storageAction(() => {
    localStorage.setItem(storageKey, JSON.stringify(state()));
    feedback.textContent = ui.saved;
  });
});
restore.addEventListener("click", () => storageAction(() => {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (!saved) return;
  applyState(saved);
  search();
}));
forget.addEventListener("click", () => storageAction(() => {
  localStorage.removeItem(storageKey);
  feedback.textContent = ui.removed;
}));

const initial = Object.fromEntries(new URL(window.location.href).searchParams);
applyState(initial);
storageAction();
if (initial.ingredients) search(false);
