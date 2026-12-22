import { getContent } from "#lib/content.js";
import { htmlToText } from "#lib/markdown.js";

export async function load({ params }) {
  const { slug } = params;
  const content = await getContent();
  const post = content.queryContent(`mf2/${slug}`);
  const description = htmlToText(post.abstract || post.description || "");
  return { post, description, about: content.meta.about };
}
