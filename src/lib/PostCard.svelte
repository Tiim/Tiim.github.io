<script>
  import { formatDate } from "#lib/date.js";

  let {
    /** Any post, created by toCard() */
    post,
    /**
     * Label blog posts, projects and pages with their type, for lists that mix
     * them. Microposts are always labelled.
     */
    showKind = false,
  } = $props();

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
  // tags every micropost gets automatically, not worth showing
  const autoTags = ["indieweb", "mf2"];

  /** @param {string} url */
  function shortUrl(url) {
    return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  }

  const folder = $derived(post.slug.split("/")[0]);
  const isMicro = $derived(folder === "mf2");
  const kind = $derived.by(() => {
    if (isMicro) return microKinds[post.type] ?? microKinds.note;
    return showKind ? kinds[folder] : undefined;
  });
  const permalink = $derived(`/${post.slug}`);
  const date = $derived(post.date ? new Date(post.date) : null);
  const image = $derived.by(() => {
    const photo = post.photos?.[0];
    if (post.cover_image) {
      return {
        src: post.cover_image,
        alt: photo?.alt || post.title,
        cls: "u-featured",
      };
    }
    return isMicro && photo
      ? { src: photo.url, alt: photo.alt, cls: "u-photo" }
      : null;
  });
  const target = $derived(post.in_reply_to || post.repost_of || post.like_of);
  const tags = $derived(
    (post.tags ?? []).filter((tag) => !isMicro || !autoTags.includes(tag)),
  );
</script>

<article class="card post-card h-entry">
  {#if kind || date}
    <header>
      {#if kind}
        <span class="kind">
          <span aria-hidden="true">{kind.icon}</span>
          {kind.label}
        </span>
      {/if}
      {#if date}
        <a class={["date", { "u-url": !post.title }]} href={permalink}>
          <time class="dt-published" datetime={date.toISOString()}>
            {formatDate(date)}
          </time>
        </a>
      {/if}
    </header>
  {/if}

  {#if post.title}
    <h3><a class="p-name u-url" href={permalink}>{post.title}</a></h3>
  {/if}

  {#if image}
    <!-- the title already links to the post, so don't make it two tab stops -->
    <a class="image" href={permalink} tabindex={post.title ? -1 : undefined}>
      <img class={image.cls} src={image.src} alt={image.alt} loading="lazy" />
    </a>
  {/if}

  {#if isMicro}
    {#if post.contentHtml?.trim()}
      <div class="text e-content">{@html post.contentHtml}</div>
    {/if}
    <span class="hidden p-summary">{post.description || ""}</span>
  {:else if post.description}
    <div class="text p-summary">{post.description}</div>
  {:else if post.abstract}
    <div class="text p-summary">{@html post.abstract}</div>
  {/if}

  {#if target}
    <a
      class={[
        "target",
        {
          "u-in-reply-to": target === post.in_reply_to,
          "u-repost-of": target === post.repost_of,
          "u-like-of": target === post.like_of,
        },
      ]}
      href={target.url}
    >
      <span class="target-title">{target.name || shortUrl(target.url)}</span>
      <span class="target-host">{target.host}</span>
    </a>
  {/if}

  {#if post.rsvp}
    <p class="rsvp">RSVP: <strong class="p-rsvp">{post.rsvp}</strong></p>
  {/if}

  {#if post.links?.length || tags.length}
    <footer>
      {#if post.links?.length}
        <div class="post-links">
          {#each post.links as link}
            <span class="post-link">{@html link}</span>
          {/each}
        </div>
      {/if}
      {#if tags.length}
        <div class="hashtags">
          {#each tags as tag}
            <a class="p-category" href={`/tags/${tag}`}>#{tag}</a>
          {/each}
        </div>
      {/if}
    </footer>
  {/if}
</article>

<style>
  .post-card {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 1rem 1.25rem;
    text-align: left;
    overflow-wrap: anywhere;
  }
  header {
    display: flex;
    justify-content: space-between;
    gap: 0.6rem;
    font-size: 0.85rem;
  }
  .kind {
    font-weight: bold;
  }
  .date {
    color: var(--muted);
  }
  .date:hover {
    color: var(--font-color-link-hover);
    text-decoration: underline;
  }
  h3 {
    font-size: 1rem;
    margin: 0;
  }
  .image img {
    display: block;
    width: 100%;
    aspect-ratio: 2 / 1; /* like most covers */
    object-fit: cover;
    margin: 0;
    border-radius: 0.5rem;
    background-color: var(--background-color-light-2);
  }
  /* many covers contain text, which must not be cut off */
  .image .u-featured {
    object-fit: contain;
  }
  .text {
    color: var(--font-color-muted);
    display: -webkit-box;
    -webkit-line-clamp: 6;
    line-clamp: 6;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .text :global(p) {
    margin: 0 0 0.4rem;
  }
  .text :global(p:last-child) {
    margin-bottom: 0;
  }
  .target {
    display: flex;
    flex-direction: column;
    padding: 0.6rem 0.8rem;
    border-left: 3px solid var(--color-syntax-1);
    border-radius: 0.5rem;
    background-color: var(--background-color-light-2);
  }
  .target:hover .target-title {
    text-decoration: underline;
  }
  .target-title {
    color: var(--font-color);
    line-height: 1.35;
  }
  .target-host {
    font-size: 0.8rem;
    color: var(--font-color-light);
  }
  .rsvp {
    margin: 0;
  }
  /* at the bottom of the card, which can be stretched to the row height */
  footer {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: auto;
    font-size: 0.85rem;
  }
  .post-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .post-link {
    position: relative;
    padding: 0.3rem 0.7rem;
    border-radius: 0.5rem;
    background-color: var(--background-color-light-2);
  }
  .post-link :global(p) {
    margin: 0;
  }
  /* make the whole button clickable, not only its text */
  .post-link :global(a)::after {
    content: "";
    position: absolute;
    inset: 0;
  }
  .hashtags {
    display: flex;
    flex-wrap: wrap;
    column-gap: 0.6rem;
  }
  .hidden {
    display: none;
  }
</style>
