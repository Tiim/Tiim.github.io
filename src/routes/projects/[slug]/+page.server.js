import { getContent } from "#lib/content.js";
import { getDescription } from "#lib/description.server.js";

/** @type {import('./$types').EntryGenerator} */
export async function entries() {
  const { projects } = await getContent();
  return projects.map((post) => ({
    slug: post.slug.slice("projects/".length),
  }));
}

export async function load({ params }) {
  const { slug } = params;
  const content = await getContent();
  const project = content.queryContent(`projects/${slug}`);
  const about = content.meta.about;

  return { project, description: getDescription(project), about };
}
