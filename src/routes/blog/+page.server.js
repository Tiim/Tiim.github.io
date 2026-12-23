import { toCard } from "#lib/cards.js";
import { getContent } from "#lib/content.js";

export async function load() {
  const content = await getContent();

  return { posts: content.allBlogPosts.map(toCard) };
}
