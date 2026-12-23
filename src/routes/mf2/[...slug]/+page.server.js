import { getContent } from "#lib/content.js";
import { htmlToText } from "#lib/markdown.js";

/** @type {import('./$types').EntryGenerator} */
export async function entries() {
  const { notes } = await getContent();
  return notes.map((post) => ({ slug: post.slug.slice("mf2/".length) }));
}

export async function load({ params }) {
  const { slug } = params;
  const content = await getContent();
  const post = content.queryContent(`mf2/${slug}`);
  const description = htmlToText(post.abstract || post.description || "");
  return { post, description, about: content.meta.about };
}
