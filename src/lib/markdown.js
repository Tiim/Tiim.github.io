import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkFrontmatter from "remark-frontmatter";
import remarkExtractFrontmatter from "remark-extract-frontmatter";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import rehypeExternalLinks from "rehype-external-links";
import { CORE_SCHEMA, load, mergeTag, timestampTag } from "js-yaml";
import { readFile } from "node:fs/promises";
import { dev } from "$app/environment";
import extractAbstract from "./markdown/extractAbstract";
import slugify from "slugify";
import { rehypeCallout } from "./markdown/rehypeCallout";
import { rehypeMermaid } from "./markdown/rehypeMermaid";
import { remarkHighlight } from "./markdown/remarkHighlight";
import { remarkRootRelativeLink } from "./markdown/remarkRootRelativeLink";

// js-yaml only parses dates and merge keys when asked to. YAML11_SCHEMA would
// include both, but also turns `rsvp: yes` into a boolean.
const frontmatterSchema = CORE_SCHEMA.withTags(timestampTag, mergeTag);
const parseYaml = (str) => load(str, { schema: frontmatterSchema });

/**
 *
 * @param {String} fileName
 * @returns {Promise<{html: string, slug: string} & Record<string,any>>}
 */
export async function process(fileName) {
  const str = await readFile(`content/` + fileName, "utf8");

  let md = unified()
    .use(remarkParse)
    .use(remarkRootRelativeLink)
    .use(remarkFrontmatter)
    .use(remarkExtractFrontmatter, { yaml: parseYaml })
    .use(remarkHighlight)
    .use(extractAbstract)
    .use(remarkRehype)
    .use(rehypeCallout)
    .use(rehypeMermaid)
    .use(rehypeExternalLinks, { rel: ["nofollow", "noopener", "noreferrer"] })
    .use(rehypeStringify);

  const processed = await md.process(str);
  /**
   * @type {Record<string, any>}
   */
  const metadata = processed.data;
  const html = processed.toString("utf-8");

  const tags =
    metadata.content_tags
      ?.map((tag) => tag.toLowerCase())
      .map((tag) => slugify(tag)) ?? [];

  // all short-form IndieWeb content is tagged automatically
  if (fileName.startsWith("mf2/")) {
    tags.push("indieweb", "mf2");
  }

  metadata.tags = [...new Set(tags)].sort();

  metadata.links = metadata.links?.map((link) => renderString(link));

  if (fileName.startsWith("mf2/")) {
    metadata.published = true;
    normalizeMf2(metadata);
    metadata.type = getPostType(metadata);
    metadata.displayTitle = getDisplayTitle(metadata);
  } else {
    metadata.type = "article";
  }

  if (!metadata.date && metadata.published) {
    throw new Error(`No date in ${fileName}`);
  }

  // err when we use date without time value, for all entries after 2023-01-29
  const d = metadata.date;
  if (
    d &&
    d.getTime() > new Date("2023-01-29T08:45:25.000Z").getTime() &&
    d.getUTCHours() === 0 &&
    d.getUTCMinutes() === 0 &&
    d.getUTCSeconds() === 0
  ) {
    console.log(d);
    throw new Error(
      `No time value in date frontmatter, (the time is midnight): ${fileName}`,
    );
  }

  if (!metadata.cover_image) {
    metadata.cover_image = metadata.photos?.[0]?.url;
  }

  // the rendered markdown body without the generated mf2 context markup
  metadata.contentHtml = html;

  const mf2 = getMf2Markup(metadata, html);
  const mf2html = mf2.markup;
  // notes with their own content are best summarised by that content
  if (!metadata.description && !(metadata.displayTitle && metadata.abstract)) {
    metadata.description = mf2.summary;
  }
  if (metadata.published || dev) {
    return { html: mf2html, slug: fileName.slice(0, -3), ...metadata };
  } else {
    console.log(`Unpublished: ${fileName}, (${metadata.title}). Skipped.`);
  }
}

export function renderString(string) {
  return unified()
    .use(remarkParse)
    .use(remarkHighlight)
    .use(remarkRootRelativeLink)
    .use(remarkRehype)
    .use(rehypeExternalLinks, { rel: ["nofollow", "noopener", "noreferrer"] })
    .use(rehypeCallout)
    .use(rehypeStringify)
    .processSync(string)
    .toString("utf-8");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Link with escaped url and text. Only http(s) urls are linked, the urls can
 * come from other sites.
 */
function mf2Link(className, url, text) {
  const isWebUrl =
    URL.canParse(url, "https://tiim.ch") &&
    /^https?:$/.test(new URL(url, "https://tiim.ch").protocol);
  if (!isWebUrl) return escapeHtml(text);
  return `<a class="${className}" href="${escapeHtml(url)}">${escapeHtml(text)}</a>`;
}

/**
 * The markup is HTML with all metadata escaped, the summary is plain text.
 */
function getMf2Markup(metadata, html) {
  let prefixMarkup = "";
  let suffixMarkup = "";
  let summary = "";
  if (metadata.in_reply_to) {
    const reply = metadata.in_reply_to;
    const text = reply.name || reply.author?.name || reply.url;
    prefixMarkup += `<p>This post is in reply to "${mf2Link("u-in-reply-to", reply.url, text)}"</p>`;
    summary += `💬 In reply to: ${text}`;
  }
  if (metadata.like_of) {
    const like = metadata.like_of;
    const text = like.name || like.content || like.url;
    prefixMarkup += `<p>Liked ${mf2Link("u-like-of", like.url, text)}</p>`;
    summary += `❤️ Liked: ${text}`;
  }
  if (metadata.repost_of) {
    const repost = metadata.repost_of;
    const text = repost.name || repost.url;
    prefixMarkup += `<p>Reposted ${mf2Link("u-repost-of", repost.url, text)}</p>`;
    summary += `♺Shared: ${text}`;
  }
  if (metadata.rsvp) {
    prefixMarkup += `<p>RSVP: <span class="p-rsvp">${escapeHtml(metadata.rsvp)}</span></p>`;
    summary += `💌 RSVP: ${metadata.rsvp}`;
  }
  if (metadata.syndication && metadata.syndication.length) {
    if (typeof metadata.syndication === "string") {
      metadata.syndication = [metadata.syndication];
    }
    suffixMarkup += `<blockquote class="syndication">This post is also on <ul>`;
    metadata.syndication.forEach((syndication) => {
      const text = new URL(syndication).hostname || syndication;
      suffixMarkup += `<li>${mf2Link("u-syndication", syndication, text)}</li>`;
    });
    suffixMarkup += `</ul></blockquote>`;
  }

  if (prefixMarkup) {
    prefixMarkup = `<div class="mf2">${prefixMarkup}</div>\n`;
    html = prefixMarkup + html;
  }
  if (suffixMarkup) {
    suffixMarkup = `<div class="mf2">${suffixMarkup}</div>\n`;
    html = html + suffixMarkup;
  }

  return { markup: html, summary };
}

// https://indieweb.org/post-type-discovery
function getPostType(metadata) {
  if (["yes", "no", "maybe", "interested"].includes(metadata.rsvp)) {
    return "rsvp";
  } else if (metadata.in_reply_to) {
    return "reply";
  } else if (metadata.repost_of) {
    return "repost";
  } else if (metadata.like_of) {
    return "like";
  } else if (metadata.photos?.length) {
    return "photo";
  }
  return "note";
}

/**
 * Cleans up frontmatter of short-form posts, which is mostly written by micropub clients.
 * @param {Record<string, any>} metadata
 */
function normalizeMf2(metadata) {
  const props = metadata.raw_data?.items?.[0]?.properties ?? {};
  delete metadata.raw_data;
  const title = (metadata.title || metadata.name)?.trim();

  for (const key of ["in_reply_to", "like_of", "repost_of"]) {
    if (typeof metadata[key] === "string") {
      metadata[key] = { url: metadata[key] };
    }
    if (metadata[key]?.url) {
      metadata[key].host = hostname(metadata[key].url);
    }
  }

  // Micropub clients store the title of a liked or reposted page as the name of the post.
  const target = metadata.like_of || metadata.repost_of;
  if (target && !metadata.in_reply_to && title) {
    target.name = target.name || title;
    delete metadata.title;
  } else if (title) {
    metadata.title = title;
  }
  delete metadata.name;

  if (typeof metadata.syndication === "string") {
    metadata.syndication = [metadata.syndication];
  }

  if (metadata.photos) {
    const alts = props["mp-photo-alt"] ?? [];
    metadata.photos = metadata.photos
      .map((photo) => (typeof photo === "string" ? { url: photo } : photo))
      .map((photo, i) => ({
        ...photo,
        alt: (photo.alt || alts[i] || "").trim(),
      }));
  }
}

/**
 * A human readable title for posts that might not have one.
 * @param {Record<string, any>} metadata
 */
function getDisplayTitle(metadata) {
  if (metadata.title) return metadata.title;
  const target = (t) => (t.name ? `"${t.name}"` : t.host || t.url);
  if (metadata.rsvp) return `RSVP: ${metadata.rsvp}`;
  if (metadata.in_reply_to) return `Reply to ${target(metadata.in_reply_to)}`;
  if (metadata.repost_of) return `Shared ${target(metadata.repost_of)}`;
  if (metadata.like_of) return `Liked ${target(metadata.like_of)}`;

  const text = htmlToText(metadata.abstract ?? "");
  if (text) {
    return text.length > 60 ? text.slice(0, 57).trimEnd() + "…" : text;
  }
  return metadata.photos?.length ? "Photo" : "Note";
}

export function htmlToText(html) {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, n) =>
      String.fromCodePoint(parseInt(n, 16)),
    )
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(parseInt(n, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function hostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
