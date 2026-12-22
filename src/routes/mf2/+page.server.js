import { getContent } from "#lib/content.js";

export async function load() {
  const content = await getContent();
  return { notes: content.notes, about: content.meta.about };
}
