import { getContent } from "#lib/content.js";

export async function load() {
  let posts = (await getContent()).allBlogPosts;

  return { posts };
}
