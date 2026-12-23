import { getContent } from "#lib/content.js";
import { buildFeed } from "#lib/feed.js";

export const prerender = true;
export async function GET() {
  const content = await getContent();
  const posts = Object.values(content.contentMap);

  return buildFeed(posts, {
    title: "Tim Bachmann's Blog - Full RSS Feed",
    description:
      "Everything about web development, programming, and other things that might interest me. This feed contains blog posts as well as notes, replys and other content.",
    id: "https://tiim.ch/full-rss.xml",
    rssUrl: "https://tiim.ch/full-rss.xml",
  });
}
