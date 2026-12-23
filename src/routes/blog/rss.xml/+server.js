import { getContent } from "#lib/content.js";
import { buildFeed } from "#lib/feed.js";

export const prerender = true;
export async function GET() {
  const posts = (await getContent()).allBlogPosts;

  return buildFeed(posts, {
    title: "Tim Bachmann's Blog",
    description:
      "Blog about web development, programming, and anything that might interest me.",
    id: "https://tiim.ch/",
    rssUrl: "https://tiim.ch/blog/rss.xml",
  });
}
