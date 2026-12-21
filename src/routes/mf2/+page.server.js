import { getContent } from "$lib/content";

export async function load() {
  const content = await getContent();
  return { notes: content.notes, about: content.meta.about };
}
