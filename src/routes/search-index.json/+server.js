import { getContent } from "#lib/content.js";
import { toSearchEntry } from "#lib/searchEntry.server.js";

export const prerender = true;

// Everything /search needs, the index itself is built in the browser.
export async function GET() {
  const { allContent } = await getContent();
  return Response.json(allContent.map(toSearchEntry));
}
