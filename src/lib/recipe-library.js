export const libraryKey = "bloom-recipe-library-v1";
export const recentLimit = 12;

function slugs(items) {
  return [...new Set(Array.isArray(items)
    ? items.filter(item => typeof item === "string" && /^[a-z0-9-]+$/.test(item))
    : [])];
}

export function readLibrary(raw) {
  let state;
  try { state = JSON.parse(raw ?? "null"); } catch { /* Ignore invalid browser data. */ }
  return {
    saved: slugs(state?.saved),
    recent: slugs(state?.recent).slice(0, recentLimit),
    paused: state?.paused === true
  };
}

export function visit(state, slug) {
  if (state.paused) return state;
  return { ...state, recent: slugs([slug, ...state.recent]).slice(0, recentLimit) };
}

export function toggleSaved(state, slug) {
  const saved = state.saved.includes(slug)
    ? state.saved.filter(item => item !== slug)
    : slugs([slug, ...state.saved]);
  return { ...state, saved };
}
