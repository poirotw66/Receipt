import { getCollection } from "astro:content";
import type { APIRoute } from "astro";

export const GET: APIRoute = async () => Response.json(
  (await getCollection("recipes")).map(({ slug, data }) => ({
    slug, title: data.title, minutes: data.totalTime, tool: data.equipment[0],
    core: data.ingredients.filter(i => i.isCore).map(i => i.name), category: data.category
  }))
);
