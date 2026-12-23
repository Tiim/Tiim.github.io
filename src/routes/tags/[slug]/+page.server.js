import { pick, toCard } from "#lib/cards.js";
import { getContent } from "#lib/content.js";

/** @type {import('./$types').EntryGenerator} */
export async function entries() {
  const { tags } = await getContent();
  return tags.map(({ tag }) => ({ slug: tag }));
}

export async function load({ params }) {
  const { slug } = params;
  const content = await getContent();

  const tag = content.tags.find((tag) => tag.tag === slug);
  const posts = content.tagsMap[slug] || [];
  return { posts: posts.map(toCard), details: pick(tag, ["tag", "html"]) };
}
