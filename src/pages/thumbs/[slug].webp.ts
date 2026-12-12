import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import sharp from "sharp";

export async function getStaticPaths() {
  return (await getCollection("recipes")).map(({ slug, data }) => ({
    params: { slug }, props: { src: data.coverImage }
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const thumbnail = await sharp("public" + props.src)
    .resize({ width: 400, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
  return new Response(new Uint8Array(thumbnail), { headers: { "Content-Type": "image/webp" } });
};
