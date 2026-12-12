(() => {
  const locale = document.documentElement.lang || "zh-Hant";

  window.bloomTrack = (eventName, parameters = {}) => {
    if (typeof eventName !== "string" || !eventName) {
      return;
    }

    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, {
        page_locale: locale,
        transport_type: "beacon",
        ...parameters
      });
    }
  };

  const grid = document.querySelector("[data-fridge-results] [data-result-grid]");
  if (grid && typeof IntersectionObserver === "function") {
    const exposure = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting && entry.intersectionRect.height > 0)) return;
      const count = grid.querySelectorAll(".recipe-card__link").length;
      if (!count) return;
      exposure.disconnect();
      window.bloomTrack("fridge_results_view", { result_count: count });
    });
    exposure.observe(grid);
  }

  document.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const link = target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement)) {
        return;
      }

      const guide = window.location.pathname.match(/^\/guides\/([^/]+)\/$/);
      const recipe = link.pathname.match(/^\/recipes\/([^/]+)\/$/);
      if (link.origin === window.location.origin && link.pathname === "/weekly-menu/" && link.searchParams.has("recipe")) {
        const source = link.closest("[data-fridge-results]") ? "fridge" : "recipe";
        window.bloomTrack("weekly_menu_open", { source });
      }
      if (guide && link.origin === window.location.origin) {
        if (recipe) {
          window.bloomTrack("guide_recipe_click", { guide_slug: guide[1], recipe_slug: recipe[1] });
        } else if (link.pathname === "/tools/fridge-recipe/") {
          window.bloomTrack("guide_fridge_click", { guide_slug: guide[1] });
        }
      }

      if (link.classList.contains("recipe-card__link")) {
        const url = new URL(link.href, window.location.href);
        const parts = url.pathname.split("/").filter(Boolean);
        const recipeIndex = parts.indexOf("recipes");
        const recipeSlug = recipeIndex >= 0 ? parts[recipeIndex + 1] : "";

        if (link.closest("[data-fridge-results]")) {
          window.bloomTrack("fridge_recipe_click", { recipe_slug: recipeSlug });
        }
        window.bloomTrack("recipe_card_click", {
          recipe_slug: recipeSlug,
          link_url: url.pathname
        });
      }

      if (link.origin !== window.location.origin && /^https?:$/.test(link.protocol)) {
        window.bloomTrack("outbound_link_click", {
          link_domain: link.hostname,
          link_url: link.origin + link.pathname
        });
      }
    },
    { capture: true }
  );
})();
