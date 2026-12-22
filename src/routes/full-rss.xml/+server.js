import { Feed } from "feed";
import remoteImages from "$content/links.json";
import { getContent } from "#lib/content.js";

export const prerender = true;
export async function GET() {
  const content = await getContent();
  const posts = Object.values(content.contentMap);

  var feed = new Feed({
    title: "Tim Bachmann's Blog - Full RSS Feed",
    description:
      "Everything about web development, programming, and other things that might interest me. This feed contains blog posts as well as notes, replys and other content.",
    id: "https://tiim.ch/full-rss.xml",
    link: "https://tiim.ch/",
    language: "en",
    image: remoteImages.favicon,
    favicon: remoteImages.favicon,
    copyright: "Tim Bachmann",
    updated: new Date(),
    feedLinks: {
      rss: "https://tiim.ch/full-rss.xml",
    },
    author: {
      name: "Tim Bachmann",
      email: "hey@tiim.ch",
      link: "https://tiim.ch/",
    },
  });

  posts.forEach((post) => {
    let image = post.cover_image?.trim();
    if (image && !image.startsWith("http")) {
      image = `https://tiim.ch/${image}`;
    }

    feed.addItem({
      title: post.title || post.displayTitle,
      id: `https://tiim.ch/${post.slug}`,
      link: `https://tiim.ch/${post.slug}`,
      description: post.description,
      content: post.html + "\n" + css,
      category: post.tags.map((t) => ({ name: t, term: t })),
      author: [
        {
          name: "Tim Bachmann",
          email: "hey@tiim.ch",
          link: "https://tiim.ch/",
        },
      ],
      date: new Date(post.modified || post.date),
      image,
    });
  });

  const headers = new Headers();
  headers.append("Content-Type", "text/xml; charset=utf-8");
  return new Response(feed.rss2(), { headers });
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
