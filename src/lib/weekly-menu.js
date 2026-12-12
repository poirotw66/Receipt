import { fixedPerBatch, numeric } from "./portion.js";

/** @typedef {[name:string, amount:string, unit:string]} Quantity */
/** @typedef {{slug:string, title:string, image:string, minutes:number, servings:number, cost:number, dinner:boolean, equipment:string, food:Quantity[], pantry:Quantity[]}} Meal */
/** @typedef {{people:number, budget:number, minutes:number}} Limits */

export const weekdays = ["週一", "週二", "週三", "週四", "週五", "週六", "週日"];
export const budgets = [280, 420, 560, 0];
export const timeLimits = [15, 20, 30, 0];
export const partySizes = [1, 2, 3, 4, 5, 6];
export const defaults = { people: 2, budget: 420, minutes: 20 };

// Planning allowances per serving, independent of package sizes or current prices.
function allowance(names) {
  if (/牛(絞?肉|排|腩|腱|小排)|鮭|蝦|干貝|松露|海鮮|鱈|透抽|花枝|鴨肉|羊肉/.test(names)) return 120;
  if (/魚(?!高湯)|鮪|蚵|蛤|貝|蟹|排骨|雞腿|五花|起司|酪梨/.test(names)) return 80;
  if (/雞(胸|翅|肉|塊)|全雞|豬|肉(?!桂)|培根|火腿|香腸|鮮奶油|貢丸/.test(names)) return 60;
  return 40;
}

/** @returns {Meal} */
export function toMeal({ slug, data }) {
  /** @returns {Quantity} */
  const tuple = ({ name, amount, unit }) => [name.trim(), amount.trim(), unit.trim()];
  const dinner = /^(飯麵|家常菜|主菜|韓式主菜|韓式鍋物|韓式米飯|韓式飯食|限定主餐|海鮮主菜|雞肉主菜|魚料理|蛋料理|排餐盤)$/.test(data.category)
    && !/早餐|早午餐|甜點/.test(data.title);
  return {
    slug, title: data.title, image: data.coverImage, minutes: data.totalTime,
    servings: data.servings, equipment: data.equipment[0],
    dinner, cost: allowance(data.ingredients.map(item => item.name).join(" ")),
    food: data.ingredients.map(tuple), pantry: data.seasonings.map(tuple)
  };
}

/** @param {Meal[]} meals */
export function weeklyCost(meals) {
  return meals.reduce((sum, meal) => sum + meal.cost, 0);
}

/** @param {Meal[]} catalog @param {Limits} limits @param {Meal[]} keep */
function candidates(catalog, limits, keep) {
  const used = new Set(keep.map(meal => meal.slug));
  return catalog.filter(meal => meal.dinner && !used.has(meal.slug)
    && (!limits.minutes || meal.minutes <= limits.minutes));
}

/** Reserve enough for the cheapest remaining days before each draw.
 * @param {Meal[]} catalog @param {Limits} limits @returns {Meal[] | undefined}
 */
export function planWeek(catalog, limits, random = Math.random) {
  const pool = candidates(catalog, limits, []).sort((a, b) => a.cost - b.cost);
  const count = weekdays.length;
  let remaining = limits.budget || Infinity;
  if (pool.length < count || weeklyCost(pool.slice(0, count)) > remaining) return;
  const week = [];
  while (week.length < count) {
    const reserve = count - week.length - 1;
    const available = remaining - weeklyCost(pool.slice(0, reserve));
    const choices = pool.filter(meal => meal.cost <= available);
    const [meal] = pool.splice(Math.floor(random() * choices.length), 1);
    remaining -= meal.cost;
    week.push(meal);
  }
  return week;
}

/** @param {Meal[]} catalog @param {Limits} limits @param {Meal[]} week @param {number} index */
export function swapChoices(catalog, limits, week, index) {
  const allowed = (limits.budget || Infinity) - weeklyCost(week) + week[index].cost;
  return candidates(catalog, limits, week).filter(meal => meal.cost <= allowed);
}

function formatNumber(n) {
  const rounded = Math.round(n * 100) / 100;
  return Math.abs(n - rounded) < 1e-8 ? String(rounded) : "約 " + rounded;
}

/** @param {Meal[]} week @param {number} people */
export function shoppingList(week, people) {
  const groups = new Map();
  for (const meal of week) {
    for (const items of [meal.food, meal.pantry]) {
      for (const [name, amount, rawUnit] of items) {
        const group = groups.get(name) ?? { name, pantry: true, totals: new Map(), notes: new Set() };
        if (items === meal.food) group.pantry = false;
        groups.set(name, group);
        // Parenthesized weights describe the original serving, not the scaled total.
        const unit = rawUnit.split("（")[0].replace(/^公克$/, "克");
        const value = numeric(amount);
        if (value !== undefined && fixedPerBatch(name, amount, rawUnit)) {
          group.notes.add(amount + rawUnit + "（每鍋）");
        } else if (unit === "少許") {
          group.notes.add(unit);
        } else if (value === undefined) {
          group.notes.add([amount, unit].filter(Boolean).join(" "));
        } else {
          const key = unit === "公升" ? "毫升" : unit;
          const scaled = value * people / meal.servings * (unit === "公升" ? 1000 : 1);
          group.totals.set(key, (group.totals.get(key) ?? 0) + scaled);
        }
      }
    }
  }
  return Array.from(groups.values(), group => {
    const totals = [...group.totals].map(([unit, n]) => formatNumber(n) + unit);
    const quantity = [...totals, ...group.notes].join(" ＋ ");
    return { name: group.name, pantry: group.pantry, quantity, key: JSON.stringify([group.name, quantity]) };
  }).sort((a, b) => Number(a.pantry) - Number(b.pantry) || a.name.localeCompare(b.name, "zh-TW"));
}

/** @param {string|null} serialized @param {Meal[]} catalog */
export function restoreWeek(serialized, catalog) {
  if (!serialized) return;
  try {
    const { people, budget, minutes, slugs, checked } = JSON.parse(serialized);
    if (!partySizes.includes(people) || !budgets.includes(budget) || !timeLimits.includes(minutes)
      || !Array.isArray(slugs) || slugs.length !== weekdays.length || !Array.isArray(checked)) return;
    const week = slugs.map(slug => catalog.find(item => item.slug === slug));
    if (!week.every(meal => meal !== undefined)) return;
    return { limits: { people, budget, minutes }, week, checked: new Set(checked) };
  } catch {
    return;
  }
}
