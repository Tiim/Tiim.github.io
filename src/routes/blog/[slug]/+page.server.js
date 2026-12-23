import { getContent } from "#lib/content.js";
import { getDescription } from "#lib/description.server.js";

export async function load({ params }) {
  const { slug } = params;
  const content = await getContent();
  const post = content.queryContent(`blog/${slug}`);
  return { post, description: getDescription(post), about: content.meta.about };
}
