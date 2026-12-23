import { getContent } from "#lib/content.js";
import { getDescription } from "#lib/description.server.js";

/** @type {import('./$types').EntryGenerator} */
export async function entries() {
  const { allBlogPosts } = await getContent();
  return allBlogPosts.map((post) => ({
    slug: post.slug.slice("blog/".length),
  }));
}

export async function load({ params }) {
  const { slug } = params;
  const content = await getContent();
  const post = content.queryContent(`blog/${slug}`);
  return { post, description: getDescription(post), about: content.meta.about };
}
