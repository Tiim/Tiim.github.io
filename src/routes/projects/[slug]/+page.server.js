import { getContent } from "#lib/content.js";
import { getDescription } from "#lib/description.server.js";

export async function load({ params }) {
  const { slug } = params;
  const content = await getContent();
  const project = content.queryContent(`projects/${slug}`);
  const about = content.meta.about;

  return { project, description: getDescription(project), about };
}
