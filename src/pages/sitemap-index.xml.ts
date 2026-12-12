import type { APIRoute } from "astro";
import { renderSitemapIndex } from "../lib/sitemap";
import { buildRecipeSitemapEntries } from "../lib/recipe-sitemap";

export const GET: APIRoute = async () =>
  new Response(
    renderSitemapIndex([
      "/sitemap-pages.xml",
      ...((await buildRecipeSitemapEntries("core")).length ? ["/sitemap-core-recipes.xml"] : []),
      "/sitemap-other-zh-recipes.xml",
      "/sitemap-en-recipes.xml",
      "/sitemap-ja-ko-pilot.xml",
      "/sitemap-ingredients.xml",
      "/sitemap-scenarios.xml"
    ]),
    {
      headers: {
        "Content-Type": "application/xml; charset=utf-8"
      }
    }
  );
