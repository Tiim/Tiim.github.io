import { readdir, readFile } from "node:fs/promises";
import { dirname } from "node:path/posix";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { webmentionSchema } from "./frontmatter";
import { hostname, parseYaml } from "./markdown";

const FOLDER = "content/webmentions";

// Mentions are often whole blog posts, replies are usually short.
const MAX_LENGTH = { mention: 300 };
const DEFAULT_MAX_LENGTH = 1500;

// Shown as a row of avatars. Their text is mostly just "Liked <title>".
const REACTIONS = ["like", "repost", "bookmark"];

/**
 * Loads the approved webmentions. The path of a file is
 * `<slug of the post>/<hash of the source>.md`.
 *
 * @returns {Promise<Record<string, Record<string, any>[]>>} the webmentions by post slug, oldest first
 */
export async function loadWebmentions() {
  let files;
  try {
    files = await readdir(FOLDER, { recursive: true });
  } catch (err) {
    // git doesn't keep the folder when the last webmention is removed.
    if (err.code === "ENOENT") return {};
    throw err;
  }
  files = files.filter((file) => file.endsWith(".md")).sort();

  const mentions = await Promise.all(
    files.map(async (file) => {
      const str = await readFile(`${FOLDER}/${file}`, "utf8");
      try {
        return { slug: dirname(file), ...parseWebmention(str) };
      } catch (err) {
        console.warn(`${FOLDER}/${file}: skipped, ${err.message}`);
        return null;
      }
    }),
  );

  // The same page can have two files if its URL was written differently. The
  // one received last is shown.
  const unique = new Map();
  for (const entry of mentions.filter(Boolean)) {
    const key = `${entry.slug} ${pageKey(entry.source)}`;
    const other = unique.get(key);
    if (!other || (entry.received ?? 0) > (other.received ?? 0)) {
      unique.set(key, entry);
    }
  }

  const bySlug = {};
  for (const { slug, mention } of unique.values()) {
    (bySlug[slug] ??= []).push(mention);
  }
  for (const list of Object.values(bySlug)) {
    list.sort((a, b) => (a.date?.getTime() ?? 0) - (b.date?.getTime() ?? 0));
  }
  return bySlug;
}

/**
 * The source without the parts that don't change the page: protocol, fragment
 * and trailing slash. URL already lowercases the host.
 */
function pageKey(source) {
  const { host, pathname, search } = new URL(source);
  return host + pathname.replace(/\/$/, "") + search;
}

/**
 * Splits a file into its validated frontmatter and the markdown body.
 *
 * @param {string} str
 * @param {import("zod").ZodType} schema
 */
export function parseFile(str, schema) {
  const match = /^---\r?\n(.*?\r?\n)---(?:\r?\n(.*))?$/s.exec(str);
  if (!match) throw new Error("no frontmatter");
  const [, yaml, body = ""] = match;
  const result = schema.safeParse(parseYaml(yaml));
  if (!result.success) {
    throw new Error(
      result.error.issues
        .map(({ path, message }) => `${path.join(".")}: ${message}`)
        .join(", "),
    );
  }
  return { data: result.data, body };
}

function parseWebmention(str) {
  const { data, body } = parseFile(str, webmentionSchema);
  const { source, url, type, rsvp, author, published, received } = data;

  const link = url || source;
  const mention = {
    url: link,
    type,
    rsvp,
    author: {
      name: author.name?.trim() || hostname(author.url || link),
      url: author.url || link,
      photo: author.photo,
    },
    date: published || received,
    paragraphs: REACTIONS.includes(type)
      ? []
      : truncate(toParagraphs(body), MAX_LENGTH[type] ?? DEFAULT_MAX_LENGTH),
  };
  return { source, received, mention };
}

/**
 * The body is plain text, escaped as markdown. It comes from other sites, so it
 * is only ever handled as text and never as HTML.
 */
export function toParagraphs(markdown) {
  return unified()
    .use(remarkParse)
    .parse(markdown)
    .children.map((block) => {
      let text = "";
      visit(block, (node) => {
        if (node.type === "break") text += "\n";
        else if ("value" in node) text += node.value;
      });
      return text.trim();
    })
    .filter(Boolean);
}

function truncate(paragraphs, maxLength) {
  const result = [];
  let left = maxLength;
  for (const paragraph of paragraphs) {
    // Array.from doesn't split emojis in half.
    const chars = Array.from(paragraph);
    if (chars.length > left) {
      result.push(chars.slice(0, left).join("").trimEnd() + "…");
      break;
    }
    result.push(paragraph);
    left -= chars.length;
    if (left <= 0) {
      if (paragraphs.length > result.length) result.push("…");
      break;
    }
  }
  return result;
}
