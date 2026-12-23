import { pick, toCard } from "#lib/cards.js";
import { getContent } from "#lib/content.js";

export async function load() {
  const content = await getContent();
  const indexMeta = pick(content.meta.index, ["html"]);
  const mf2 = content.mf2;

  const recent = content.allContent.slice(0, 6).map(toCard);

  return { indexMeta, mf2, recent };
}
