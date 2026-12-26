import { pick } from "#lib/cards.js";
import { getDescription } from "#lib/description.server.js";
import { htmlToText } from "#lib/markdown.js";

/**
 * What a search result shows for a post.
 *
 * @param {Record<string, any>} post
 */
export function toSearchResult(post) {
  const result = pick(post, ["slug", "type", "date", "tags"]);
  result.title = post.title || post.displayTitle;
  // The generated description of microposts only repeats their title.
  if (!post.slug.startsWith("mf2/")) result.description = getDescription(post);
  return result;
}

/**
 * Search result with the full text of the post as plain text.
 *
 * @param {Record<string, any>} post
 */
export function toSearchEntry(post) {
  // Likes and reposts often have no text besides the page they are about.
  const targets = [post.in_reply_to, post.repost_of, post.like_of]
    .filter((target) => target)
    .flatMap(({ name, host }) => [name, host]);
  const photos = post.photos?.map((photo) => photo.alt) ?? [];

  return {
    ...toSearchResult(post),
    text: [htmlToText(post.contentHtml), ...targets, ...photos]
      .filter((text) => text)
      .join(" "),
  };
}
