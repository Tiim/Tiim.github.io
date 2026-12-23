import { getContent } from "#lib/content.js";

export async function load({ params }) {
  const { slug } = params;
  const content = await getContent();
  const post = content.queryContent(`blog/${slug}`);
  return { post, about: content.meta.about };
}
