<script>
  import mf2 from "$content/mf2.json";

  /** A short-form post from content/mf2 */
  let { post } = $props();

  const kinds = {
    like: { icon: "❤️", label: "Liked" },
    repost: { icon: "🔁", label: "Shared" },
    reply: { icon: "💬", label: "Replied" },
    rsvp: { icon: "💌", label: "RSVP" },
    photo: { icon: "📷", label: "Photo" },
    note: { icon: "📔", label: "Note" },
  };
  // tags every mf2 post gets automatically, not worth showing
  const autoTags = ["indieweb", "mf2"];

  /** @param {string} url */
  function shortUrl(url) {
    return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  }

  const kind = $derived(kinds[post.type] ?? kinds.note);
  const permalink = $derived(`/${post.slug}`);
  const date = $derived(post.date ? new Date(post.date) : null);
  const target = $derived(post.in_reply_to || post.repost_of || post.like_of);
  const hasContent = $derived(!!post.contentHtml?.trim());
  const photo = $derived(post.photos?.[0]);
  const tags = $derived((post.tags ?? []).filter((t) => !autoTags.includes(t)));
</script>

<article class="card micro h-entry">
  <header>
    <img class="avatar" src={mf2.photo} alt="" />
    <span class="kind">
      <span aria-hidden="true">{kind.icon}</span>
      {kind.label}
    </span>
    {#if date}
      <a class="u-url date" href={permalink}>
        <time class="dt-published" datetime={date.toISOString()}>
          {date.toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </time>
      </a>
    {/if}
  </header>

  {#if post.title}
    <h3 class="p-name title"><a href={permalink}>{post.title}</a></h3>
  {/if}

  {#if hasContent}
    <div class="e-content content">{@html post.contentHtml}</div>
  {/if}

  {#if photo}
    <a class="photo" href={permalink}>
      <img class="u-photo" src={photo.url} alt={photo.alt} loading="lazy" />
    </a>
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

  <div class="spacer"></div>

  <footer>
    {#if tags.length}
      <span class="hashtags">
        {#each tags as tag}
          <a class="p-category" href={`/tags/${tag}`}>#{tag}</a>
        {/each}
      </span>
    {/if}
    <a class="open" href={permalink}>Open →</a>
  </footer>

  <span class="hidden p-summary">{post.description || ""}</span>
</article>

<style>
  .micro {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 1rem 1.25rem;
    text-align: left;
    overflow-wrap: anywhere;
  }
  header {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.85rem;
  }
  .avatar {
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    margin: 0;
  }
  .kind {
    font-weight: bold;
    color: var(--font-color);
  }
  .date {
    margin-left: auto;
    color: var(--font-color-light);
  }
  .title {
    font-size: 1rem;
    margin: 0;
  }
  .content {
    color: var(--font-color-muted);
    display: -webkit-box;
    -webkit-line-clamp: 6;
    line-clamp: 6;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .content :global(p) {
    margin: 0 0 0.4rem;
  }
  .photo img {
    display: block;
    width: 100%;
    max-height: 14rem;
    object-fit: cover;
    margin: 0;
    border-radius: 0.75rem;
    background-color: var(--background-color-light-2);
  }
  .target {
    display: flex;
    flex-direction: column;
    padding: 0.6rem 0.8rem;
    border-left: 3px solid var(--color-syntax-1);
    border-radius: 0.5rem;
    background-color: var(--background-color-light-2);
    color: inherit;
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
  .spacer {
    flex-grow: 1;
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.5rem 1rem;
    font-size: 0.85rem;
  }
  .hashtags {
    display: flex;
    flex-wrap: wrap;
    column-gap: 0.6rem;
  }
  .open {
    margin-left: auto;
  }
  .hidden {
    display: none;
  }
</style>
