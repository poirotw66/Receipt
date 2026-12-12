const FRIDGE_TOOL_PATH = /^\/(?:en\/|ja\/|ko\/)?tools\/fridge-recipe\/?$/;

export function isFridgeToolQueryState(url: URL): boolean {
  return (
    FRIDGE_TOOL_PATH.test(url.pathname) &&
    ["ingredients", "preferences", "missing", "strict"].some(key => url.searchParams.has(key))
  );
}

export function applyFridgeQueryRobots(response: Response, requestUrl: URL): Response {
  const menuSelection = /^\/weekly-menu\/?$/.test(requestUrl.pathname) && requestUrl.searchParams.has("recipe");
  if (!menuSelection && !isFridgeToolQueryState(requestUrl)) {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", "noindex, follow");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
