/** @typedef {{slug:string,title:string,minutes:number,tool:string,core:string[],category:string}} Meal */
/** @param {Meal[]} catalog @param {{saved:string[],recent:string[],paused:boolean}} state */
export function suggestMeals(catalog, state, maxMinutes = Infinity) {
  const index = new Map(catalog.map(r => [r.slug, r]));
  const saved = new Set(state.saved);
  const known = new Set([...saved, ...(state.paused ? [] : state.recent)]);
  const weights = new Map();
  for (const slug of known) {
    for (const name of new Set(index.get(slug)?.core ?? [])) {
      const entry = weights.get(name) ?? { score: 0, saved: false };
      entry.score += saved.has(slug) ? 3 : 1;
      entry.saved ||= saved.has(slug);
      weights.set(name, entry);
    }
  }
  const ranked = [];
  for (const meal of catalog) {
    if (known.has(meal.slug) || meal.minutes > maxMinutes) continue;
    const matches = [...new Set(meal.core)].filter(x => weights.has(x))
      .sort((a,b) => weights.get(b).score - weights.get(a).score);
    if (!matches.length) continue;
    const first = weights.get(matches[0]);
    const score = matches.reduce((sum,x) => sum + weights.get(x).score, 0);
    const reason = (first.saved ? "收藏過" : "最近看過") + "的料理也用到" + matches[0];
    ranked.push({ meal, reason, score });
  }
  ranked.sort((a,b) => b.score - a.score || a.meal.minutes - b.meal.minutes || a.meal.slug.localeCompare(b.meal.slug));
  const categories = new Set();
  const varied = [];
  for (const item of ranked) {
    if (!categories.has(item.meal.category)) varied.push(item);
    categories.add(item.meal.category);
    if (varied.length === 3) break;
  }
  return varied.concat(ranked.filter(item => !varied.includes(item)));
}
