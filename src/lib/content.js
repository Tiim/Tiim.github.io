import { readdir } from "node:fs/promises";
import { dev } from "$app/environment";
import { error } from "@sveltejs/kit";
import { process } from "./markdown";
import { loadComments } from "./comments.server";
import { loadWebmentions } from "./webmentions.server";
import mf2 from "$content/mf2.json";

let contentPromise = null;
export function getContent() {
  if (dev) {
    return loadContent();
  }
  // Cache the promise instead of the result, so that concurrent calls share it.
  contentPromise ??= loadContent().catch((err) => {
    contentPromise = null;
    throw err;
  });
  return contentPromise;
}

async function loadContent() {
  const allBlogPosts = await loadBlogPosts();

  const pages = await loadPages();
  const projects = await loadProjects();
  const meta = postsToMap(await loadMetadata());
  const notes = await loadNotes();

  const tags = await loadTags(allBlogPosts, projects, notes);
  const tagsMap = blogPostsToTagMap(allBlogPosts, projects, notes);

  const contentMap = postsToMap(allBlogPosts, projects, pages, notes);

  addToPosts(contentMap, "webmentions", await loadWebmentions());
  addToPosts(contentMap, "comments", await loadComments());

  const allContent = [...allBlogPosts, ...projects, ...pages, ...notes];

  allContent.sort(byDateDesc);

  return {
    allBlogPosts,
    pages,
    projects,
    tags,
    tagsMap,
    contentMap,
    meta,
    mf2,
    notes,
    allContent,
    queryContent(slug) {
      if (this.contentMap[slug] != null) {
        return this.contentMap[slug];
      }
      throw new error(404, "Can't find content with slug: " + slug);
    },
  };
}

/**
 * @param {Record<string, any>} contentMap
 * @param {"webmentions" | "comments"} key also the name of the content folder
 * @param {Record<string, any[]>} bySlug
 */
function addToPosts(contentMap, key, bySlug) {
  for (const [slug, items] of Object.entries(bySlug)) {
    if (contentMap[slug]) {
      contentMap[slug][key] = items;
    } else {
      console.warn(`content/${key}/${slug}: there is no such post`);
    }
  }
}

function blogPostsToTagMap(...posts) {
  const allPosts = posts.flat();
  return allPosts.reduce((acc, post) => {
    post.tags.forEach((tag) => {
      if (!acc[tag]) {
        acc[tag] = [];
      }
      acc[tag].push(post);
    });
    return acc;
  }, {});
}

async function loadTags(...posts) {
  const allPosts = posts.flat();
  const tags = [
    ...new Set(
      allPosts
        .map((post) => post.tags)
        .flat()
        .filter((tag) => tag)
        .map((tag) => tag.toLowerCase()),
    ),
  ];
  const tagsData = (await loadMarkdownFolder("tags"))
    .map((td) => ({
      ...td,
      tag: td.slug.split("/").pop().toLowerCase(),
    }))
    .reduce((acc, tag) => {
      acc[tag.tag] = tag;
      return acc;
    }, {});

  return tags.map((tag) => tagsData[tag] || { tag });
}

async function loadProjects() {
  const projects = await loadMarkdownFolder("projects");
  projects.sort(byDateDesc);
  return projects;
}

async function loadNotes() {
  const notes = await loadMarkdownFolder("mf2");
  notes.sort(byDateDesc);
  return notes;
}

async function loadMetadata() {
  const entries = await loadMarkdownFolder("metadata");

  return entries.map((entry) => {
    entry.html = Object.entries(mf2).reduce((prev, [key, value]) => {
      const realKey = `p-${key.replace(/_/g, "-")}`;
      return prev.replace(
        `{{${key}}}`,
        `<span class="${realKey}">${value}</span>`,
      );
    }, entry.html);
    entry.slug = entry.slug.replace("metadata/", "");
    return entry;
  });
}

async function loadPages() {
  const pages = await loadMarkdownFolder("pages");
  return pages;
}

async function loadBlogPosts() {
  const posts = await loadMarkdownFolder("blog");
  posts.sort(byDateDesc);
  return posts;
}

function postsToMap(...posts) {
  const allPosts = posts.flat();
  return allPosts.reduce((acc, post) => {
    acc[post.slug] = post;
    return acc;
  }, {});
}

// Newest first, entries without a valid date last. Entries with the same date
// keep their order, which is the file name order from loadMarkdownFolder().
function byDateDesc(a, b) {
  return timestamp(b) - timestamp(a);
}

function timestamp({ date }) {
  return new Date(date).getTime() || 0;
}

async function loadMarkdownFolder(folder) {
  const dir = await readdir("content/" + folder, { recursive: true });
  // The order of readdir can change between runs.
  dir.sort();
  const results = await Promise.allSettled(
    dir
      .filter((fileName) => /.+\.md$/.test(fileName))
      .map((fn) => `${folder}/${fn}`)
      .map(async (fileName) => {
        const data = await process(fileName);
        return data;
      }),
  );
  // Report the problems of all files in the folder at once.
  const errors = results
    .filter((result) => result.status === "rejected")
    .map((result) => result.reason);
  if (errors.length === 1) throw errors[0];
  if (errors.length) {
    throw new Error(errors.map((err) => err.message).join("\n\n"), {
      cause: errors,
    });
  }
  const files = results.map((result) => result.value);
  return files.filter((p) => p).map((p) => ({ ...p, folder }));
}
