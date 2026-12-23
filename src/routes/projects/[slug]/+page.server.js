import { getContent } from "#lib/content.js";

export async function load({ params }) {
  const { slug } = params;
  const content = await getContent();
  const project = content.queryContent(`projects/${slug}`);
  const about = content.meta.about;

  return { project, about };
}
