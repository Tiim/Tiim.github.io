import { Feed } from "feed";
import remoteImages from "$content/links.json";
import { absoluteHtml } from "./markdown/absoluteHtml.js";

const author = {
  name: "Tim Bachmann",
  email: "hey@tiim.ch",
  link: "https://tiim.ch/",
};

/**
 * Builds the response for an RSS feed. The items keep the order of `posts`.
 *
 * @param {object[]} posts content entries from getContent()
 * @param {{ title: string, description: string, id: string, rssUrl: string }} metadata
 */
export function buildFeed(posts, { title, description, id, rssUrl }) {
  const feed = new Feed({
    title,
    description,
    id,
    link: "https://tiim.ch/",
    language: "en",
    image: remoteImages.favicon,
    favicon: remoteImages.favicon,
    copyright: author.name,
    updated: new Date(),
    feedLinks: {
      rss: rssUrl,
    },
    author,
  });

  for (const post of posts) {
    let image = post.cover_image?.trim();
    if (image && !image.startsWith("http")) {
      image = `https://tiim.ch/${image}`;
    }

    feed.addItem({
      title: post.title || post.displayTitle,
      id: `https://tiim.ch/${post.slug}`,
      link: `https://tiim.ch/${post.slug}`,
      description: post.description,
      content: itemContent(post),
      category: post.tags.map((t) => ({ name: t, term: t })),
      author: [author],
      date: new Date(post.date),
      image,
    });
  }

  return new Response(feed.rss2(), {
    headers: { "Content-Type": "text/xml; charset=utf-8" },
  });
}

function itemContent(post) {
  return absoluteHtml(post.html) + "\n" + css;
}

const css = `
<style>
* {
  box-sizing: border-box;
}
.callout {
  padding: 0;
  padding-bottom: 0.5rem;
  border-left: 4px solid rgba(68, 138, 255, 1);
}
.callout > * {
  padding-left: 1rem;
  padding-right: 1rem;
}
.callout-title {
  display: flex;
  align-items: center;
  width: 100%;
  font-weight: bold;
  background-color: rgba(68, 138, 255, 0.2);
  padding: 0.5rem 1rem;
  gap: 1rem;
}
.callout-icon {
  width: 1.2rem;
  height: 1.2rem;
  margin: 0 !important;
  padding: 0;
  fill: currentColor;
  opacity: 0.4;
}
</style>
`;
