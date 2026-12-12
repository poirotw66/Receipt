import { track } from "./engagement";
import { libraryKey, readLibrary, recentLimit, toggleSaved, visit } from "./recipe-library.js";

type Recipe = { slug: string; title: string; minutes: number; tool: string };
type Shelf = "saved" | "recent";

export function initLibrary() {
  const dialog = document.querySelector<HTMLDialogElement>(".library");
  if (!dialog?.showModal) return;
  const launch = document.querySelector<HTMLButtonElement>(".library-open")!;
  const toast = document.querySelector<HTMLElement>(".library-toast")!;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const list = get("[data-library-list]");
  const empty = get("[data-library-empty]");
  const notice = get("[data-library-notice]");
  const tracking = get<HTMLButtonElement>("[data-tracking]");
  const clear = get<HTMLButtonElement>("[data-clear]");
  const tabs = [...dialog.querySelectorAll<HTMLButtonElement>("[data-shelf]")];
  let shelf: Shelf = "saved";
  let state = readLibrary(null);
  let temporary = false;
  let catalog: Map<string, Recipe> | undefined;
  let toastId: number;
  const warning = "瀏覽器無法儲存，變更只保留到離開此頁。";
  function load() {
    if (temporary) return;
    try { state = readLibrary(localStorage.getItem(libraryKey)); }
    catch { temporary = true; }
  }
  function announce(text: string) {
    toast.textContent = text;
    toast.hidden = false;
    window.clearTimeout(toastId);
    toastId = window.setTimeout(() => { toast.hidden = true; }, temporary ? 5000 : 1800);
  }
  function commit(next: typeof state) {
    state = next;
    if (!temporary) {
      try { localStorage.setItem(libraryKey, JSON.stringify(state)); }
      catch { temporary = true; }
      if (!temporary) window.dispatchEvent(new Event("library-change"));
    }
    sync();
  }
  function updateHeart(button: HTMLButtonElement) {
    const saved = state.saved.includes(button.dataset.save!);
    button.setAttribute("aria-pressed", String(saved));
    button.title = saved ? "取消收藏" : "加入收藏";
    const label = button.querySelector("span");
    if (label) label.textContent = saved ? "已收藏" : "收藏";
  }
  function heart(slug: string, title: string, detailed = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "recipe-heart";
    button.dataset.save = slug;
    button.setAttribute("aria-label", "收藏 " + title);
    button.append(launch.querySelector("svg")!.cloneNode(true));
    if (detailed) button.append(document.createElement("span"));
    updateHeart(button);
    return button;
  }
  function attachCards(root: ParentNode) {
    for (const card of root.querySelectorAll<HTMLElement>("[data-save-card]")) {
      if (card.querySelector("[data-save]")) continue;
      card.append(heart(card.dataset.saveCard!, card.querySelector("h3")!.textContent!));
    }
  }
  function render() {
    const ids = state[shelf].filter(slug => catalog?.has(slug));
    for (const tab of tabs) {
      const key = tab.dataset.shelf as Shelf;
      tab.setAttribute("aria-pressed", String(key === shelf));
      const count = state[key].filter(slug => catalog?.has(slug)).length;
      tab.textContent = (key === "saved" ? "我的收藏" : "最近瀏覽") + " " + count;
    }
    notice.textContent = temporary ? warning : shelf === "saved" ? "收藏只保存在這個瀏覽器，最新加入的排在前面。"
      : (state.paused ? "已暫停記錄。" : "") + "這個瀏覽器最多保留最近看過的 " + recentLimit + " 道菜。";
    get("[data-history-actions]").hidden = shelf !== "recent";
    tracking.textContent = state.paused ? "恢復記錄" : "暫停記錄";
    clear.disabled = !state.recent.length;
    empty.hidden = ids.length > 0;
    empty.textContent = shelf === "saved" ? "還沒有收藏。點食譜上的愛心，下次就能從這裡找到它。" : "這裡還沒有瀏覽紀錄。";
    list.replaceChildren();
    for (const slug of ids) {
      const recipe = catalog!.get(slug)!;
      const row = document.createElement("li");
      const link = document.createElement("a");
      link.href = "/recipes/" + slug + "/";
      const image = new Image(72, 72);
      image.alt = "";
      image.loading = "lazy";
      image.src = "/thumbs/" + slug + ".webp";
      const label = document.createElement("span");
      const name = document.createElement("strong");
      name.textContent = recipe.title;
      const meta = document.createElement("small");
      meta.textContent = recipe.minutes + " 分鐘 · " + recipe.tool;
      label.append(name, meta);
      link.append(image, label);
      row.append(link, heart(slug, recipe.title));
      if (shelf === "recent") {
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "×";
        remove.setAttribute("aria-label", "從最近瀏覽移除 " + recipe.title);
        remove.onclick = () => {
          const index = ids.indexOf(slug);
          load();
          commit({ ...state, recent: state.recent.filter(item => item !== slug) });
          focusRow(index);
        };
        row.append(remove);
      }
      list.append(row);
    }
  }
  function focusRow(index: number) {
    const row = list.children[Math.min(index, list.children.length - 1)];
    (row?.querySelector("a") ?? tabs.find(tab => tab.dataset.shelf === shelf))?.focus();
  }
  function sync() {
    launch.classList.toggle("has-saved", !!state.saved.length);
    document.querySelectorAll<HTMLButtonElement>("[data-save]").forEach(updateHeart);
    if (dialog!.open && catalog) render();
  }
  document.addEventListener("click", event => {
    const button = event.target instanceof Element && event.target.closest<HTMLButtonElement>("[data-save]");
    if (!button) return;
    const slug = button.dataset.save!;
    const index = [...list.querySelectorAll("[data-save]")].indexOf(button);
    load();
    commit(toggleSaved(state, slug));
    track(state.saved.includes(slug) ? "recipe_save" : "recipe_unsave", {
      recipe_slug: slug, placement: index >= 0 ? "library" : button.closest("[data-save-detail]") ? "detail" :
        button.closest("[data-result-grid]") ? "fridge" : "card"
    });
    if (index >= 0) {
      if (shelf === "saved") focusRow(index);
      else list.querySelectorAll<HTMLButtonElement>("[data-save]")[index]?.focus();
    } else announce(temporary ? warning : state.saved.includes(slug) ? "已加入我的收藏" : "已取消收藏");
  });
  for (const tab of tabs) tab.onclick = () => {
    shelf = tab.dataset.shelf as Shelf;
    get(".library-content").scrollTop = 0;
    render();
  };
  tracking.onclick = () => {
    load();
    commit({ ...state, paused: !state.paused });
  };
  clear.onclick = () => {
    if (!window.confirm("清空最近瀏覽？已收藏的食譜會保留。")) return;
    load();
    commit({ ...state, recent: [] });
    tracking.focus();
  };
  launch.onclick = async () => {
    load();
    dialog.showModal();
    track("library_open");
    if (!catalog) {
      tabs.forEach(tab => tab.disabled = true);
      get("[data-history-actions]").hidden = true;
      notice.textContent = "正在整理食譜…";
      try {
        const response = await fetch("/recipe-library.json");
        if (!response.ok) throw new Error();
        const data: Recipe[] = await response.json();
        catalog = new Map(data.map(row => [row.slug, row]));
      } catch {
        notice.textContent = "暫時無法載入清單，請關閉後重試。";
        return;
      }
      tabs.forEach(tab => tab.disabled = false);
    }
    render();
    get(".library-content").scrollTop = 0;
  };
  load();
  const detail = document.querySelector<HTMLElement>("[data-save-detail]");
  if (detail) {
    const slug = detail.dataset.saveDetail!;
    if (!state.paused) commit(visit(state, slug));
    detail.append(heart(slug, document.querySelector("h1")!.textContent!, true));
  }
  attachCards(document);
  const fridge = document.querySelector("[data-result-grid]");
  if (fridge) new MutationObserver(() => attachCards(fridge)).observe(fridge, { childList: true });
  sync();
  launch.hidden = false;
  window.addEventListener("storage", event => {
    if (event.key === libraryKey || !event.key) { load(); sync(); }
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) { load(); sync(); }
  });
}
