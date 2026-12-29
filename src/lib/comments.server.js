import { readdir, readFile } from "node:fs/promises";
import { basename, dirname } from "node:path/posix";
import { commentSchema } from "./frontmatter";
import { parseFile, toParagraphs } from "./webmentions.server";

const FOLDER = "content/comments";

/**
 * Loads the comments that were written with the comment form the site had until
 * 2025. The path of a file is `<slug of the post>/<id of the comment>.md`.
 *
 * @returns {Promise<Record<string, Record<string, any>[]>>} the comments by post slug, oldest first, with their `replies`
 */
export async function loadComments() {
  const files = (await readdir(FOLDER, { recursive: true }))
    .filter((file) => file.endsWith(".md"))
    .sort();

  const comments = await Promise.all(
    files.map(async (file) => {
      const str = await readFile(`${FOLDER}/${file}`, "utf8");
      try {
        const { data, body } = parseFile(str, commentSchema);
        return {
          slug: dirname(file),
          id: basename(file, ".md"),
          replyTo: data.reply_to,
          author: { name: data.name?.trim() || "Anonymous" },
          date: data.date,
          paragraphs: toParagraphs(body),
          replies: [],
        };
      } catch (err) {
        throw new Error(`${FOLDER}/${file}: ${err.message}`, { cause: err });
      }
    }),
  );
  comments.sort((a, b) => a.date.getTime() - b.date.getTime());

  const byId = new Map(comments.map((comment) => [comment.id, comment]));
  const bySlug = {};
  for (const { slug, replyTo, ...comment } of comments) {
    // The parent can be missing if it was deleted. Only an older comment can
    // be the parent, so there are no cycles.
    const parent = byId.get(replyTo);
    if (parent?.slug === slug && parent.date < comment.date) {
      parent.replies.push(comment);
    } else {
      (bySlug[slug] ??= []).push(comment);
    }
  }
  return bySlug;
}
