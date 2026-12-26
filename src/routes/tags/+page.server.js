import { getContent } from "#lib/content.js";

export async function load() {
  const content = await getContent();

  const tags = content.tags.map(({ tag }) => ({
    tag,
    count: content.tagsMap[tag]?.length ?? 0,
  }));

  // Most used first, tags with the same count alphabetically.
  tags.sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  return { tags };
}
