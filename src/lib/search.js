import MiniSearch from "minisearch";

const SNIPPET_LENGTH = 200;

/**
 * Loads all content and builds the search index.
 *
 * @returns {Promise<(query: string) => Record<string, any>[]>} search function,
 *   returns the matching posts, best match first
 */
export async function loadSearch() {
  const response = await fetch("/search-index.json");
  if (!response.ok) {
    throw new Error(`Can't load the search index: ${response.status}`);
  }
  const entries = await response.json();
  const bySlug = new Map(entries.map((entry) => [entry.slug, entry]));

  const index = new MiniSearch({
    idField: "slug",
    fields: ["title", "tags", "description", "text"],
    extractField: (entry, field) =>
      field === "tags" ? entry.tags?.join(" ") : entry[field],
  });
  index.addAll(entries);

  return (query) =>
    index
      .search(query, {
        combineWith: "AND",
        boost: { title: 4, tags: 3, description: 2 },
        // The last word might not be fully typed yet.
        prefix: (term, i, terms) => i === terms.length - 1,
        fuzzy: (term) => (term.length > 4 ? 0.2 : false),
        // Likes and reposts shouldn't crowd out my own writing.
        boostDocument: (slug) =>
          ["like", "repost"].includes(bySlug.get(slug).type) ? 0.3 : 1,
      })
      .map(({ id, terms }) => {
        const entry = bySlug.get(id);
        const pattern = termPattern(terms);
        return {
          ...entry,
          titleParts: highlight(entry.title, pattern),
          snippetParts: highlight(getSnippet(entry, pattern), pattern),
        };
      });
}

/** Matches the given words, but not inside of longer words. */
function termPattern(terms) {
  const words = terms
    .toSorted((a, b) => b.length - a.length)
    .map((term) => term.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&"));
  return new RegExp(
    `(?<![\\p{L}\\p{N}])(${words.join("|")})(?![\\p{L}\\p{N}])`,
    "giu",
  );
}

/** The text around the first match, or the description if there is none. */
function getSnippet({ text, description }, pattern) {
  const match = text.search(pattern);
  if (match === -1 && description) return description;

  let start = Math.max(0, match - SNIPPET_LENGTH / 3);
  // Don't start in the middle of a word.
  if (start > 0) start = text.indexOf(" ", start) + 1;
  let end = start + SNIPPET_LENGTH;
  if (end < text.length) end = Math.max(text.lastIndexOf(" ", end), match + 1);

  return (
    (start > 0 ? "…" : "") +
    text.slice(start, end) +
    (end < text.length ? "…" : "")
  );
}

/**
 * Splits plain text into parts, so it can be shown without using HTML.
 *
 * @param {string} text
 * @param {RegExp} pattern with one group, so split() keeps the matches
 */
function highlight(text, pattern) {
  return text
    .split(pattern)
    .map((part, i) => ({ text: part, match: i % 2 === 1 }));
}
