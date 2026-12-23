// Page data is embedded in the HTML, so list pages only pass on the fields
// their components use instead of the full posts.

/**
 * Data for PostCard, or MicroPostCard for posts from content/mf2.
 *
 * @param {Record<string, any>} post
 */
export function toCard(post) {
  if (post.slug.startsWith("mf2/")) return toMicroPostCard(post);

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
    ...toMicroPostCard(note),
    ...pick(note, ["displayTitle", "syndication"]),
  };
}

function toMicroPostCard(post) {
  const card = pick(post, [
    "slug",
    "type",
    "title",
    "date",
    "tags",
    "contentHtml",
    "description",
    "rsvp",
  ]);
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
