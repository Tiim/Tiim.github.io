import { getContent } from "#lib/content.js";
import { getDescription } from "#lib/description.server.js";

/** @type {import('./$types').EntryGenerator} */
export async function entries() {
  const { pages } = await getContent();
  return pages.map((post) => ({ page_slug: post.slug.slice("pages/".length) }));
}

export async function load({ params }) {
  const { page_slug } = params;

  const content = await getContent();
  const page = content.queryContent(`pages/${page_slug}`);
  const about = content.meta.about;
  return { page, description: getDescription(page), about };
}
