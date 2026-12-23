import { htmlToText } from "#lib/markdown.js";

/**
 * Plain text summary of an article for link previews. Descriptions are plain
 * text already, the abstract is the HTML of the first paragraph.
 *
 * @param {{ description?: string, abstract?: string }} post
 * @returns {string} empty if there is nothing to show
 */
export function getDescription(post) {
  return post.description?.trim() || htmlToText(post.abstract ?? "");
}
