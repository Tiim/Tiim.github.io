// by content folder, which is the first part of the slug
const kinds = {
  blog: { icon: "📖", label: "Blog post" },
  projects: { icon: "⚙️", label: "Project" },
  pages: { icon: "📄", label: "Page" },
};
const microKinds = {
  like: { icon: "❤️", label: "Liked" },
  repost: { icon: "🔁", label: "Shared" },
  reply: { icon: "💬", label: "Replied" },
  rsvp: { icon: "💌", label: "RSVP" },
  photo: { icon: "📷", label: "Photo" },
  note: { icon: "📔", label: "Note" },
};

/**
 * Icon and label for the type of a post.
 *
 * @param {{ slug: string, type?: string }} post
 */
export function getKind(post) {
  const folder = post.slug.split("/")[0];
  if (folder === "mf2") return microKinds[post.type] ?? microKinds.note;
  return kinds[folder];
}
