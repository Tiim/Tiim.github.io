import { createHash } from "node:crypto";
import { fromHtml } from "hast-util-from-html";
import { visit } from "unist-util-visit";
import { getContent } from "#lib/content.js";
import { absoluteHtml } from "#lib/markdown/absoluteHtml.js";

export const prerender = true;

const SITE = "https://tiim.ch";

// Internal links used to be rendered as absolute links with this rel. The hash
// still includes both, changing it would resend the webmentions of every post
// with an internal link.
const HASHED_LINK_REL = ["nofollow", "noopener", "noreferrer"];

// Lists every published post with the links it contains, so the backend can
// send webmentions. The backend compares each build's manifest with the
// previous one: a changed `hash` means the post changed, and a post that is
// missing from the new manifest was deleted (its old targets get a last
// webmention so receivers can remove the mention).
export async function GET() {
  const content = await getContent();

  const posts = Object.values(content.contentMap)
    .map((post) => {
      const html = [post.html, ...(post.links ?? [])]
        .map((part) => absoluteHtml(part, { linkRel: HASHED_LINK_REL }))
        .join("\n");
      return {
        url: `${SITE}/${post.slug}`,
        type: post.type,
        published: toISO(post.date),
        updated: toISO(post.modified || post.date),
        hash: createHash("sha256").update(html).digest("hex"),
        targets: extractTargets(html),
      };
    })
    .sort((a, b) => a.url.localeCompare(b.url));

  const manifest = {
    version: 1,
    site: SITE,
    generated: new Date().toISOString(),
    posts,
  };

  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

/**
 * Returns the unique absolute http(s) link targets in the given HTML, sorted.
 * Links to an anchor on the same page are skipped.
 * @param {string} html
 * @returns {string[]}
 */
function extractTargets(html) {
  const targets = new Set();
  visit(fromHtml(html, { fragment: true }), "element", (node) => {
    if (node.tagName !== "a") return;
    const href = node.properties?.href;
    if (typeof href !== "string") return;
    let url;
    try {
      url = new URL(href, SITE);
    } catch {
      return;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") return;
    targets.add(url.href);
  });
  return [...targets].sort();
}

function toISO(date) {
  if (!date) return null;
  const d = new Date(date);
  return isNaN(d.getTime()) ? null : d.toISOString();
}
