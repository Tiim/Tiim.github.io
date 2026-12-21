<script>
  import mf2 from "$content/mf2.json";

  /** A post from content/mf2 */
  export let note;
  /** Render as the main content of the page instead of as an entry in a feed */
  export let full = false;

  const types = {
    note: { icon: "📔", label: "Note" },
    photo: { icon: "📷", label: "Photo" },
    reply: { icon: "💬", label: "Reply" },
    like: { icon: "👍", label: "Like" },
    repost: { icon: "🔁", label: "Repost" },
    rsvp: { icon: "💌", label: "RSVP" },
  };

  /** @param {string} url */
  function shortUrl(url) {
    return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  }

  $: type = types[note.type] ?? types.note;
  $: contexts = [
    note.in_reply_to && {
      label: "In reply to",
      cls: "u-in-reply-to",
      ...note.in_reply_to,
    },
    note.repost_of && { label: "Shared", cls: "u-repost-of", ...note.repost_of },
    note.like_of && { label: "Liked", cls: "u-like-of", ...note.like_of },
  ].filter(Boolean);
  $: date = note.date ? new Date(note.date) : null;
  $: hasContent = !!note.contentHtml?.trim();
  $: badgeTag = full && !note.title ? "h1" : "span";
</script>

<article class="note h-entry" class:full>
  <header>
    <svelte:element this={badgeTag} class="badge">
      <span aria-hidden="true">{type.icon}</span>
      {type.label}
    </svelte:element>
    {#if date}
      <a class="u-url permalink" href={`/${note.slug}`}>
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

  {#if note.title}
    {#if full}
      <h1 class="p-name title">{note.title}</h1>
    {:else}
      <h2 class="p-name title">
        <a href={`/${note.slug}`}>{note.title}</a>
      </h2>
    {/if}
  {/if}

  {#each contexts as ctx}
    <div class="context">
      <span class="context-label">{ctx.label}</span>
      <a class={ctx.cls} href={ctx.url}>{ctx.name || shortUrl(ctx.url)}</a
      >
      {#if ctx.name && ctx.host}
        <span class="host">{ctx.host}</span>
      {/if}
    </div>
  {/each}

  {#if note.rsvp}
    <p class="context">
      <span class="context-label">RSVP</span>
      <span class="p-rsvp">{note.rsvp}</span>
    </p>
  {/if}

  {#if note.photos?.length}
    <div class="photos" class:single={note.photos.length === 1}>
      {#each note.photos as photo}
        <a href={photo.url}>
          <img class="u-photo" src={photo.url} alt={photo.alt} loading="lazy" />
        </a>
      {/each}
    </div>
  {/if}

  {#if hasContent}
    <div class="e-content content">{@html note.contentHtml}</div>
  {/if}

  <footer>
    {#if note.tags?.length}
      <div class="note-tags">
        {#each note.tags as tag}
          <a class="tag p-category" href={`/tags/${tag}`}>{tag}</a>
        {/each}
      </div>
    {/if}
    {#if note.syndication?.length}
      <div class="syndication">
        Also on
        {#each note.syndication as url, i}
          <a class="u-syndication" href={url}>{new URL(url).hostname}</a
          >{i < note.syndication.length - 1 ? ", " : ""}
        {/each}
      </div>
    {/if}
  </footer>

  <slot name="author">
    <a class="p-author h-card hidden" href={mf2.url}>{mf2.name}</a>
  </slot>
  <span class="hidden p-summary">{note.description || ""}</span>
</article>

<style>
  .note {
    text-align: left;
    border-radius: 1rem;
    background-color: var(--background-color-light);
    padding: 1rem 1.25rem;
    overflow-wrap: anywhere;
  }
  .note.full {
    background-color: transparent;
    padding: 0;
  }
  header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    font-size: 0.8rem;
  }
  .badge {
    margin: 0;
    font-size: 0.8rem;
    font-weight: bold;
    color: var(--color-syntax-1);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .full header {
    font-size: 0.9rem;
  }
  .full .badge {
    font-size: 1rem;
  }
  .permalink {
    color: var(--font-color-light);
  }
  .permalink:hover {
    color: var(--font-color-link-hover);
  }
  .title {
    font-size: 1.1rem;
    margin: 0.75rem 0 0;
  }
  .full .title {
    font-size: 2rem;
  }
  .title a {
    color: inherit;
  }
  .context {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 0.5rem;
    margin: 0.75rem 0 0;
    padding: 0.5rem 0.75rem;
    border-left: 3px solid var(--color-ui-11);
    background-color: var(--background-color-light-2);
    border-radius: 0 0.5rem 0.5rem 0;
  }
  .full .context {
    margin-top: 1.5rem;
    padding: 0.75rem 1rem;
  }
  .context-label {
    font-size: 0.8rem;
    color: var(--font-color-light);
  }
  .context .host {
    font-size: 0.8rem;
    color: var(--font-color-muted);
    opacity: 0.7;
  }
  .content {
    color: var(--font-color-muted);
    margin-top: 0.75rem;
  }
  .full .content {
    margin-top: 1.5rem;
    font-size: 1.05rem;
  }
  .content :global(p) {
    margin: 0.5rem 0;
  }
  .photos {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 0.5rem;
    margin-top: 0.75rem;
  }
  .photos.single {
    grid-template-columns: 1fr;
  }
  .photos a {
    display: block;
  }
  .photos img {
    display: block;
    width: 100%;
    max-height: 32rem;
    object-fit: cover;
    margin: 0;
    border-radius: 0.5rem;
    background-color: var(--background-color-light-2);
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-top: 1rem;
    font-size: 0.8rem;
  }
  .note-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  .syndication {
    color: var(--font-color-light);
  }
  .hidden {
    display: none;
  }
</style>
