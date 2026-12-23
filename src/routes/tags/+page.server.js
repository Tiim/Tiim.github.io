import { pick } from "#lib/cards.js";
import { getContent } from "#lib/content.js";

export async function load() {
  const content = await getContent();

  const tags = content.tags.map((tag) =>
    pick(tag, ["tag", "slug", "abstract"]),
  );

  tags.sort((a, b) => a.tag.localeCompare(b.tag));
  return { tags };
}
