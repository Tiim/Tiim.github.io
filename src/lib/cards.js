// Page data is embedded in the HTML, so list pages only pass on the fields
// their components use instead of the full posts.

// tags every micropost gets automatically (see markdown.js), not worth showing
// in lists
const autoTags = ["indieweb", "mf2"];

/**
 * Data for PostCard.
 *
 * @param {Record<string, any>} post
 */
export function toCard(post) {
  if (post.slug.startsWith("mf2/")) return toMicroPost(post);

  const card = pick(post, [
    "slug",
    "title",
    "date",
    "tags",
    "links",
    "cover_image",
    "description",
  ]);
  if (post.photos?.length) card.photos = [pick(post.photos[0], ["alt"])];
  if (!post.description) card.abstract = post.abstract;
  return card;
}

/**
 * Data for NoteEntry in a feed.
 *
 * @param {Record<string, any>} note
 */
export function toNoteEntry(note) {
  return {
    ...toMicroPost(note),
    ...pick(note, ["displayTitle", "syndication"]),
  };
}

function toMicroPost(post) {
  const card = pick(post, [
    "slug",
    "type",
    "title",
    "date",
    "contentHtml",
    "description",
    "rsvp",
  ]);
  card.tags = post.tags.filter((tag) => !autoTags.includes(tag));
  for (const key of ["in_reply_to", "repost_of", "like_of"]) {
    if (post[key]) card[key] = pick(post[key], ["url", "name", "host"]);
  }
  if (post.photos) {
    card.photos = post.photos.map((photo) => pick(photo, ["url", "alt"]));
  }
  return card;
}

/**
 * @param {Record<string, any>} object
 * @param {string[]} keys
 * @returns {Record<string, any>} only the given keys, without empty values
 */
export function pick(object, keys) {
  return Object.fromEntries(
    keys.filter((key) => object[key]).map((key) => [key, object[key]]),
  );
}
