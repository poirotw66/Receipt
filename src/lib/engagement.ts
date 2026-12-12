type Action = "recipe_save" | "recipe_unsave" | "library_open" | "suggestions_view" |
  "suggestion_click" | "suggestions_more" | "suggestions_filter" | "cook_open" | "cook_complete" |
  "timer_start" | "menu_generate" | "shopping_copy" | "trial_open" | "trial_download" |
  "trial_pack" | "social_card_download" | "social_caption_copy";

type Fields = { recipe_slug?: string; placement?: string; card_format?: string; quick_only?: number };

export function track(action: Action, fields: Fields = {}) {
  const win = window as Window & { bloomTrack?: (action: Action, fields: Fields) => void };
  try { win.bloomTrack?.(action, fields); } catch { /* Analytics cannot block cooking actions. */ }
}

export function trackRecipe(action: Action, fields: Omit<Fields, "recipe_slug"> = {}) {
  const slug = document.querySelector<HTMLElement>("[data-save-detail]")?.dataset.saveDetail;
  if (slug) track(action, { recipe_slug: slug, ...fields });
}
