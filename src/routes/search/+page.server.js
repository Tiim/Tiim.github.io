import { getContent } from "#lib/content.js";
import { toSearchResult } from "#lib/searchEntry.server.js";

export async function load() {
  const { tags, tagsMap, allBlogPosts } = await getContent();

  const popularTags = tags
    .map(({ tag }) => ({ tag, count: tagsMap[tag]?.length ?? 0 }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, 12)
    .map(({ tag }) => tag);

  return { popularTags, recent: allBlogPosts.slice(0, 5).map(toSearchResult) };
}
