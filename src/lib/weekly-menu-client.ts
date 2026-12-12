import { track } from "./engagement";
import { defaults, planWeek, restoreWeek, shoppingList, swapChoices, toMeal, weekdays, weeklyCost } from "./weekly-menu.js";

type Meal = ReturnType<typeof toMeal>;
const storageKey = "bloom-weekly-menu-v1";

export function startWeeklyMenu() {
  const root = document.querySelector<HTMLElement>(".weekly")!;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const catalog: Meal[] = JSON.parse(get("#weekly-data").textContent!);
  const days = [...root.querySelectorAll<HTMLElement>(".days li")];
  const findMeal = (slug: string | null | undefined) => catalog.find(meal => meal.slug === slug);
  const notice = get("#notice");
  const storage = get("#storage");
  const people = get<HTMLSelectElement>("#party-size");
  const budget = get<HTMLSelectElement>("#week-budget");
  const minutes = get<HTMLSelectElement>("#minutes");
  const target = get<HTMLSelectElement>("#target-day");
  const picker = get<HTMLDialogElement>("#picker");
  const search = get<HTMLInputElement>("#meal-search");
  const copy = get<HTMLButtonElement>("#copy");
  const manual = get<HTMLTextAreaElement>("#manual-copy");
  const copyStatus = get("#copy-status");
  const incoming = findMeal(new URLSearchParams(location.search).get("recipe"));
  let saved;
  try {
    saved = restoreWeek(localStorage.getItem(storageKey), catalog);
  } catch {
    // The planner also works without browser storage.
  }
  let week: Meal[] = saved?.week ?? days.map(day => findMeal(day.dataset.slug)!);
  const limits = saved?.limits ?? { ...defaults };
  const checked = new Set<string>(saved?.checked);
  people.value = String(limits.people);
  budget.value = String(limits.budget);
  minutes.value = String(limits.minutes);
  let shopping: ReturnType<typeof shoppingList> = [];

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        ...limits, slugs: week.map(meal => meal.slug), checked: [...checked]
      }));
      storage.textContent = "已自動儲存在這個瀏覽器。";
    } catch {
      storage.textContent = "瀏覽器無法儲存，離開前記得複製清單。";
    }
  }

  function updateProgress() {
    const left = shopping.length - checked.size;
    get("#progress").textContent = left ? "待買 " + left + " 項" : "已全部備齊";
    copy.disabled = !left;
    get<HTMLButtonElement>("#uncheck").disabled = !checked.size;
    manual.hidden = true;
    copyStatus.textContent = "";
    persist();
  }

  function showList() {
    shopping = shoppingList(week, limits.people);
    for (const key of checked) {
      if (!shopping.some(item => item.key === key)) checked.delete(key);
    }
    const food = get("#food");
    const pantry = get("#pantry");
    food.replaceChildren();
    pantry.replaceChildren();
    for (const item of shopping) {
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = checked.has(item.key);
      box.addEventListener("change", () => {
        if (box.checked) checked.add(item.key);
        else checked.delete(item.key);
        updateProgress();
      });
      const name = document.createElement("span");
      const amount = document.createElement("strong");
      name.textContent = item.name;
      amount.textContent = item.quantity;
      label.append(box, name, amount);
      (item.pantry ? pantry : food).append(label);
    }
    get("#quantities").textContent = limits.people + " 人份，勾掉家裡已有的。不同單位分開列，用量改變會取消勾選。";
    updateProgress();
  }

  function render(message: string) {
    notice.textContent = message;
    const cost = weeklyCost(week);
    const warnings = [];
    if (limits.budget && cost > limits.budget) warnings.push("全週超出預算約 " + (cost - limits.budget) * limits.people + " 元");
    const longDays = weekdays.filter((_, i) => limits.minutes && week[i].minutes > limits.minutes);
    if (longDays.length) warnings.push(longDays.join("、") + " 超過時間設定");
    get("#caution").textContent = warnings.join("。");
    get("#cost").textContent = limits.people + " 人共約 " + cost * limits.people + " 元";
    const dayIndex = target.selectedIndex;
    target.replaceChildren();
    week.forEach((meal, i) => {
      const day = days[i];
      day.querySelector("a")!.href = "/recipes/" + meal.slug + "/";
      day.querySelector("img")!.src = meal.image;
      day.querySelector("strong")!.textContent = meal.title;
      day.querySelector("small")!.textContent = meal.minutes + " 分鐘 · " + meal.equipment + " · 每人約 " + meal.cost + " 元";
      target.add(new Option(weekdays[i] + " ・ " + meal.title, String(i)));
    });
    target.selectedIndex = Math.max(dayIndex, 0);
    showList();
  }

  function replaceDay(index: number, meal: Meal) {
    week[index] = meal;
    render(weekdays[index] + " 已換成「" + meal.title + "」。");
  }

  let selectedDay = 0;
  function showResults() {
    const query = search.value.trim().toLowerCase();
    const results = get("#results");
    results.replaceChildren();
    for (const meal of catalog) {
      if (query && !meal.title.toLowerCase().includes(query)
        && !meal.food.some(([name]) => name.toLowerCase().includes(query))) continue;
      const choice = document.createElement("button");
      choice.type = "button";
      choice.textContent = meal.title;
      const meta = document.createElement("small");
      meta.textContent = meal.minutes + " 分鐘 · 每人約 " + meal.cost + " 元";
      choice.append(meta);
      choice.addEventListener("click", () => {
        replaceDay(selectedDay, meal);
        picker.close();
      });
      results.append(choice);
    }
    if (!results.childElementCount) results.textContent = "找不到這道菜，試試其他食材。";
    results.scrollTop = 0;
  }

  search.addEventListener("input", showResults);
  get("#close-picker").onclick = () => picker.close();
  days.forEach((day, i) => {
    day.querySelector<HTMLElement>(".actions")!.hidden = false;
    day.querySelector<HTMLButtonElement>("[data-swap]")!.onclick = () => {
      const choices = swapChoices(catalog, limits, week, i);
      if (!choices.length) {
        notice.textContent = "保留其他六天時沒有符合的料理。可放寬條件或重排七天。";
        return;
      }
      replaceDay(i, choices[Math.floor(Math.random() * choices.length)]);
    };
    day.querySelector<HTMLButtonElement>("[data-pick]")!.onclick = () => {
      selectedDay = i;
      get("#pick-title").textContent = weekdays[i] + " 想吃什麼？";
      search.value = "";
      showResults();
      picker.showModal();
    };
  });

  if (incoming) {
    get("#incoming").hidden = false;
    get("#incoming-title").textContent = "加入「" + incoming.title + "」";
    const closeIncoming = () => {
      get("#incoming").hidden = true;
      const url = new URL(location.href);
      url.searchParams.delete("recipe");
      history.replaceState(history.state, "", url);
    };
    get("#dismiss-recipe").onclick = closeIncoming;
    get("#place-recipe").onclick = () => {
      replaceDay(target.selectedIndex, incoming);
      closeIncoming();
    };
  }

  people.onchange = () => {
    limits.people = Number(people.value);
    render("已重新換算購物清單。");
  };
  budget.onchange = minutes.onchange = () => {
    limits.budget = Number(budget.value);
    limits.minutes = Number(minutes.value);
    render("已保留菜色，按「重排七天」套用新條件。");
  };
  get("#generate").onclick = () => {
    const next = planWeek(catalog, limits);
    if (!next) {
      notice.textContent = "無法排滿七天，請放寬時間或預算。";
      return;
    }
    week = next;
    track("menu_generate");
    render("已安排七道不同的料理。");
  };
  get("#uncheck").onclick = () => {
    checked.clear();
    showList();
  };
  copy.onclick = async () => {
    const lines = shopping.filter(item => !checked.has(item.key)).map(item => item.name + " " + item.quantity);
    const text = "一週晚餐待買清單（" + limits.people + " 人份）\n" + lines.join("\n");
    try {
      await navigator.clipboard.writeText(text);
      track("shopping_copy");
      copyStatus.textContent = "已複製 " + lines.length + " 項待買食材。";
    } catch {
      copyStatus.textContent = "請手動複製下方文字。";
      manual.value = text;
      manual.hidden = false;
      manual.select();
    }
  };

  get(".settings").hidden = false;
  get("#shopping").hidden = false;
  render("");
}
