import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const events = [];
let click;
const window = {
  location: new URL("https://recipe.bloss0m.com/guides/cabbage-five-meals/"),
  gtag: (...args) => events.push(args)
};
const document = {
  documentElement: { lang: "zh-TW" },
  querySelector: () => null,
  addEventListener(type, listener) { if (type === "click") click = listener; }
};
class Link extends URL {
  closest(selector) {
    if (selector === "a[href]") return this;
    if (selector === "[data-fridge-results]" && this.inResults) return this;
    return null;
  }
  classList = { contains: name => name === "recipe-card__link" && this.card };
}
runInNewContext(readFileSync("public/scripts/site-analytics.js", "utf8"), {
  window, document, URL, Element: Link, HTMLAnchorElement: Link
});
const follow = (path, card = false, inResults = false) =>
  click({ target: Object.assign(new Link(path, window.location), { card, inResults }) });
follow("/recipes/bento-stir-fried-cabbage/");
follow("/tools/fridge-recipe/?ingredients=高麗菜");
follow("/about/");
assert.deepEqual(events.map(e => e[1]), ["guide_recipe_click", "guide_fridge_click"]);
assert.equal(events[0][2].guide_slug, "cabbage-five-meals");
assert.equal(events[0][2].recipe_slug, "bento-stir-fried-cabbage");
assert.ok(!JSON.stringify(events).includes("ingredients"));
window.location = new URL("/tools/fridge-recipe/", window.location);
follow("/recipes/garlic-tomato-tofu-eggs/", true, true);
follow("/recipes/garlic-tomato-tofu-eggs/", true);
assert.deepEqual(events.slice(2).map(e => e[1]), ["fridge_recipe_click", "recipe_card_click", "recipe_card_click"]);
follow("/weekly-menu/?recipe=test", false, true);
follow("/weekly-menu/?recipe=test");
assert.deepEqual(events.slice(5).map(e => [e[1], e[2].source]), [["weekly_menu_open", "fridge"], ["weekly_menu_open", "recipe"]]);
delete window.gtag;
follow("/recipes/garlic-tomato-tofu-eggs/", true, true);
assert.equal(events.length, 7);
let observe;
let cards = [];
let disconnected = false;
const grid = { querySelectorAll: () => cards };
class Observer {
  constructor(callback) { observe = callback; }
  observe(target) { assert.equal(target, grid); }
  disconnect() { disconnected = true; }
}
window.gtag = (...args) => events.push(args);
document.querySelector = selector => selector === "[data-fridge-results] [data-result-grid]" ? grid : null;
runInNewContext(readFileSync("public/scripts/site-analytics.js", "utf8"), {
  window, document, URL, Element: Link, HTMLAnchorElement: Link, IntersectionObserver: Observer
});
const visible = { isIntersecting: true, intersectionRect: { height: 20 } };
observe([visible]);
cards = [{}, {}];
observe([{ isIntersecting: false }]);
observe([{ isIntersecting: true, intersectionRect: { height: 0 } }]);
assert.equal(events.length, 7);
assert.equal(disconnected, false);
observe([visible]);
assert.equal(disconnected, true);
assert.equal(events.at(-1)[1], "fridge_results_view");
assert.equal(events.at(-1)[2].result_count, 2);
follow("mailto:example@example.com?body=private");
assert.equal(events.at(-1)[1],"fridge_results_view");
follow("https://example.com/article/?private=yes#test");
assert.equal(events.at(-1)[2].link_url,"https://example.com/article/");
console.log("Guide, fridge exposure and click tracking passed.");
