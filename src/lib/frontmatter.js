// The frontmatter schemas, one per folder in content/. Only import this from
// server code, zod should not end up in the client bundle.
import { z } from "zod";

// Posts after this date need a time. YAML dates without one are midnight UTC.
const TIME_REQUIRED_AFTER = new Date("2023-01-29T08:45:25.000Z");

const isBlank = (value) =>
  value === undefined || value === null || value === "";

// YAML turns unquoted values like 2023 into numbers.
const text = z.preprocess(
  (value) => (typeof value === "number" ? String(value) : value),
  z.string(),
);

// Empty items are dropped.
const list = (item) =>
  z.preprocess(
    (value) =>
      Array.isArray(value) ? value.filter((v) => !isBlank(v)) : value,
    z.array(item),
  );

/**
 * js-yaml only recognises timestamps with seconds. Dates that are quoted or
 * have no seconds arrive as strings, they are read as UTC like the others.
 */
function parseDate(value) {
  const match =
    typeof value === "string" &&
    /^(\d{4}-\d\d-\d\d)(?:[Tt ](\d\d:\d\d(?::\d\d(?:\.\d+)?)?) ?(Z|[+-]\d\d:?\d\d)?)?$/.exec(
      value.trim(),
    );
  if (!match) return value;
  const [, day, time = "00:00", zone = "Z"] = match;
  return new Date(`${day}T${time}${zone}`);
}

const dateTime = z.preprocess(
  parseDate,
  z.date({ error: "expected a date like 2023-01-31T12:00:00Z" }),
);

const publishDate = dateTime.refine(
  (date) =>
    date <= TIME_REQUIRED_AFTER ||
    date.getUTCHours() !== 0 ||
    date.getUTCMinutes() !== 0 ||
    date.getUTCSeconds() !== 0,
  { error: "has no time value (the time is midnight UTC)" },
);

function isWebUrl(url, base) {
  return (
    URL.canParse(url, base) && /^https?:$/.test(new URL(url, base).protocol)
  );
}

// These urls end up in links and can come from other sites, so no javascript:
const webUrl = z.string().refine((url) => url === "" || isWebUrl(url), {
  error: "expected an http(s) URL",
});

const photoUrl = z
  .string()
  .refine((url) => url === "" || isWebUrl(url, "https://tiim.ch"), {
    error: "expected an http(s) URL or a path on this site",
  });

const urlToObject = (value) =>
  typeof value === "string" ? { url: value } : value;

// Another post, as a URL or an object. Micropub clients can add more properties.
const cite = z.preprocess(
  urlToObject,
  z
    .looseObject({
      url: webUrl.nullish(),
      name: text.nullish(),
      content: text.nullish(),
    })
    .refine((post) => typeof post.url === "string" || post.name, {
      error: "needs a url",
    }),
);

const photo = z.preprocess(
  urlToObject,
  z.looseObject({ url: photoUrl.nullish(), alt: text.nullish() }),
);

// Everything markdown.js handles, whatever the folder.
const entry = z.looseObject({
  uuid: text.optional(),
  title: text.optional(),
  published: z.boolean().optional(),
  description: text.optional(),
  content_tags: list(text).optional(),
  date: publishDate.optional(),
  modified: dateTime.optional(),

  cover_image: text.optional(),
  cover_image_txt: text.optional(),
  links: list(text).optional(),

  in_reply_to: cite.optional(),
  like_of: cite.optional(),
  repost_of: cite.optional(),
  rsvp: text.optional(),
  syndication: z
    .preprocess(
      (value) => (typeof value === "string" ? [value] : value),
      list(webUrl),
    )
    .optional(),
  photos: list(photo).optional(),
});

/**
 * `required` only applies to published entries, so that drafts can be incomplete.
 */
const types = {
  blog: { schema: entry, required: ["title", "date"] },
  projects: {
    schema: entry.extend({ section: text.optional() }),
    required: ["title", "date", "section"],
  },
  pages: { schema: entry, required: ["title", "date"] },
  // Notes are mostly written by micropub clients and always published.
  mf2: {
    schema: entry.extend({
      name: text.optional(),
      published: z.unknown().optional(),
    }),
    required: ["date"],
    alwaysPublished: true,
    allowUnknown: true,
  },
  metadata: { schema: entry, required: ["date"] },
  tags: {
    schema: entry.extend({ tag: text.optional() }),
    required: ["date"],
  },
};

// Not used by the site, but by other tools or older posts. See the README.
const ignoredFields = new Set([
  "aliases",
  "created",
  "name",
  "share",
  "raw_data",
  "photo",
  "cover_caption",
  "reply_to",
]);

const optionalUrl = webUrl.min(1).optional().catch(undefined);
const optionalDate = dateTime.optional().catch(undefined);

/**
 * Files in content/webmentions/ are committed by the backend and contain data
 * from other sites. Invalid optional fields are dropped instead of reported, so
 * that nobody can break the build by sending a webmention.
 */
export const webmentionSchema = z.object({
  source: webUrl.min(1),
  url: optionalUrl,
  type: z
    .enum(["reply", "like", "repost", "bookmark", "rsvp", "mention"])
    .catch("mention"),
  rsvp: text.optional().catch(undefined),
  author: z
    .object({
      name: text.optional().catch(undefined),
      url: optionalUrl,
      photo: optionalUrl,
    })
    .catch({}),
  published: optionalDate,
  received: optionalDate,
});

/** Files in content/comments/, the comments from the old comment form. */
export const commentSchema = z.object({
  name: text.optional(),
  date: dateTime,
  reply_to: text.optional(),
});

/**
 * Checks the frontmatter of a file against the schema of its folder. Throws an
 * error that lists all problems, unknown fields only log a warning.
 *
 * @param {string} fileName path in content/
 * @param {Record<string, any>} frontmatter
 * @returns {Record<string, any>} the frontmatter with dates, texts, lists and urls normalized
 */
export function validateFrontmatter(fileName, frontmatter) {
  const { schema, required, alwaysPublished, allowUnknown } =
    types[fileName.split("/")[0]];

  // `modified:` and `modified: ""` are the same as leaving the field out.
  const filled = Object.fromEntries(
    Object.entries(frontmatter).filter(([, value]) => !isBlank(value)),
  );

  if (!allowUnknown) {
    for (const field of Object.keys(frontmatter)) {
      if (!(field in schema.shape) && !ignoredFields.has(field)) {
        console.warn(`content/${fileName}: unknown frontmatter field ${field}`);
      }
    }
  }

  const result = schema.safeParse(filled);
  const problems = (result.error?.issues ?? []).map(
    ({ path, message }) => `${z.core.toDotPath(path)}: ${message}`,
  );
  if (alwaysPublished || filled.published) {
    for (const field of required) {
      if (!(field in filled)) {
        problems.push(`${field}: required for published content`);
      }
    }
  }
  if (problems.length) {
    throw new Error(
      `Invalid frontmatter in content/${fileName}:\n` +
        problems.map((problem) => `  - ${problem}`).join("\n"),
    );
  }

  // Keep the order and the empty fields of the file.
  const metadata = { ...frontmatter, ...result.data };
  // An empty string has no .map()
  for (const field of ["content_tags", "links"]) {
    if (metadata[field] === "") metadata[field] = null;
  }
  return metadata;
}
