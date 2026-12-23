import { toNoteEntry } from "#lib/cards.js";
import { getContent } from "#lib/content.js";

export async function load() {
  const content = await getContent();
  return { notes: content.notes.map(toNoteEntry) };
}
