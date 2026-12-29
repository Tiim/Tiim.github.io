<script>
  import { onMount } from "svelte";
  import mf2 from "$content/mf2.json";
  import { formatDate } from "#lib/date.js";

  let {
    /** A post from content/mf2 */
    note,
    /** Render as the main content of the page instead of as an entry in a feed */
    full = false,
    /** Shown below the note, inside of its h-entry */
    children,
  } = $props();

  const handle = "@" + new URL(mf2.url).hostname;

  const activity = {
    like: { icon: "❤️", verb: "liked" },
    repost: { icon: "🔁", verb: "shared" },
    reply: { icon: "💬", verb: "replied to" },
    rsvp: { icon: "💌", verb: "RSVP'd" },
  };

  /** @param {string} url */
  function shortUrl(url) {
    return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  }

  const act = $derived(activity[note.type]);
  const contexts = $derived(
    [
      note.in_reply_to && { cls: "u-in-reply-to", ...note.in_reply_to },
      note.repost_of && { cls: "u-repost-of", ...note.repost_of },
      note.like_of && { cls: "u-like-of", ...note.like_of },
    ].filter(Boolean),
  );
  const date = $derived(note.date ? new Date(note.date) : null);
  const hasContent = $derived(!!note.contentHtml?.trim());
  const permalink = $derived(`/${note.slug}`);
  const absoluteDate = $derived(date ? formatDate(date) : null);

  // relative times depend on "now", so they are only computed in the browser
  let relativeDate = $state(null);
  onMount(() => {
    if (!date) return;
    const seconds = (Date.now() - date.getTime()) / 1000;
    const rtf = new Intl.RelativeTimeFormat(undefined, { style: "narrow" });
    if (seconds < 3600) {
      relativeDate = rtf.format(-Math.round(seconds / 60), "minute");
    } else if (seconds < 86400) {
      relativeDate = rtf.format(-Math.round(seconds / 3600), "hour");
    } else if (seconds < 7 * 86400) {
      relativeDate = rtf.format(-Math.round(seconds / 86400), "day");
    }
  });

  let copied = $state(false);
  async function share() {
    const url = new URL(permalink, window.location.origin).href;
    const title = note.title || note.displayTitle;
    if (navigator.share) {
      try {
        await navigator.share({ url, title });
      } catch {
        // dismissed by the user
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    copied = true;
    setTimeout(() => (copied = false), 2000);
  }
</script>

<article class={["post h-entry", { full }]}>
  {#if act && !hasContent}
    <div class="activity">
      <span class="activity-icon" aria-hidden="true">{act.icon}</span>
      <span>{mf2.name} {act.verb}</span>
    </div>
  {/if}

  <div class="post-grid">
    <a class="avatar-link" href="/" tabindex="-1" aria-hidden="true">
      <img class="avatar" src={mf2.photo} alt="" />
    </a>

    <div class="post-body">
      <header>
        <a class="p-author h-card author" href={mf2.url}>
          <img class="u-photo hidden" src={mf2.photo} alt={mf2.name} />
          <span class="p-name name">{mf2.name}</span>
          <span class="handle">{handle}</span>
        </a>
        {#if date}
          <span class="dot" aria-hidden="true">·</span>
          <a class="u-url time" href={permalink}>
            <time
              class="dt-published"
              datetime={date.toISOString()}
              title={date.toLocaleString()}
            >
              {relativeDate ?? absoluteDate}
            </time>
          </a>
        {/if}
      </header>

      {#if act && hasContent}
        <p class="reply-to">
          {act.icon}
          {act.verb[0].toUpperCase() + act.verb.slice(1)}
          {#each contexts as ctx}
            <a href={ctx.url}>{ctx.name || ctx.host}</a>
          {/each}
        </p>
      {/if}

      {#if note.title}
        {#if full}
          <h1 class="p-name title">{note.title}</h1>
        {:else}
          <h2 class="p-name title"><a href={permalink}>{note.title}</a></h2>
        {/if}
      {/if}

      {#if hasContent}
        <div class="e-content content">{@html note.contentHtml}</div>
      {/if}

      {#if note.photos?.length}
        <div class={["photos", { multi: note.photos.length > 1 }]}>
          {#each note.photos as photo}
            <a href={photo.url}>
              <img
                class="u-photo"
                src={photo.url}
                alt={photo.alt}
                loading="lazy"
              />
            </a>
          {/each}
        </div>
      {/if}

      {#each contexts as ctx}
        <a class="link-card {ctx.cls}" href={ctx.url}>
          <span class="favicon" aria-hidden="true"
            >{(ctx.host || "?")[0].toUpperCase()}</span
          >
          <span class="link-text">
            <span class="link-title">{ctx.name || shortUrl(ctx.url)}</span>
            <span class="link-host">{ctx.host}</span>
          </span>
        </a>
      {/each}

      {#if note.rsvp}
        <p class="rsvp">RSVP: <strong class="p-rsvp">{note.rsvp}</strong></p>
      {/if}

      {#if note.tags?.length}
        <div class="hashtags">
          {#each note.tags as tag}
            <a class="p-category" href={`/tags/${tag}`}>#{tag}</a>
          {/each}
        </div>
      {/if}

      {#if full && date}
        <p class="full-date">
          {date.toLocaleString(undefined, {
            dateStyle: "long",
            timeStyle: "short",
          })}
        </p>
      {/if}

      <footer class="actions">
        {#if !full}
          <a class="action" href={permalink} title="Open post">
            <span aria-hidden="true">💬</span> Open
          </a>
        {/if}
        <button class="action" type="button" onclick={share}>
          <span aria-hidden="true">🔗</span>
          {copied ? "Copied!" : "Share"}
        </button>
        {#each note.syndication ?? [] as url}
          <a class="action u-syndication" href={url}>
            <span aria-hidden="true">↗</span>
            {new URL(url).hostname.replace(/^www\./, "")}
          </a>
        {/each}
      </footer>
    </div>
  </div>

  <span class="hidden p-summary">{note.description || ""}</span>

  {@render children?.()}
</article>

<style>
  .post {
    --avatar: 3rem;
    text-align: left;
    padding: 1rem 1.25rem;
    overflow-wrap: anywhere;
  }
  .post.full {
    padding: 0;
  }
  .activity {
    display: grid;
    grid-template-columns: var(--avatar) minmax(0, 1fr);
    gap: 0.85rem;
    margin-bottom: 0.35rem;
    font-size: 0.8rem;
    font-weight: bold;
    color: var(--muted);
  }
  .activity-icon {
    justify-self: end;
  }
  .post-grid {
    display: grid;
    grid-template-columns: var(--avatar) minmax(0, 1fr);
    gap: 0.85rem;
  }
  .avatar {
    width: var(--avatar);
    height: var(--avatar);
    border-radius: 50%;
    margin: 0;
    display: block;
    background-color: var(--background-color-light-2);
  }
  header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 0.4rem;
    line-height: 1.3;
  }
  .author {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 0.4rem;
    color: inherit;
  }
  .name {
    font-weight: bold;
    color: var(--font-color);
  }
  .author:hover .name {
    text-decoration: underline;
  }
  .handle,
  .dot,
  .time {
    font-size: 0.85rem;
    color: var(--muted);
  }
  .time:hover {
    color: var(--font-color-link-hover);
    text-decoration: underline;
  }
  .reply-to {
    margin: 0.2rem 0 0;
    font-size: 0.85rem;
    color: var(--muted);
  }
  .title {
    font-size: 1.05rem;
    margin: 0.4rem 0 0;
    color: var(--font-color);
  }
  .full .title {
    font-size: 1.6rem;
  }
  .title a {
    color: inherit;
  }
  .content {
    margin-top: 0.3rem;
    color: var(--font-color-muted);
  }
  .full .content {
    font-size: 1.1rem;
  }
  .content :global(p) {
    margin: 0.4rem 0;
  }
  .photos {
    display: grid;
    gap: 2px;
    margin-top: 0.75rem;
    border-radius: 1rem;
    overflow: hidden;
    border: 1px solid var(--background-color-light-2);
  }
  .photos.multi {
    grid-template-columns: 1fr 1fr;
  }
  .photos a {
    display: block;
  }
  .photos img {
    display: block;
    width: 100%;
    max-height: 30rem;
    min-height: 8rem;
    object-fit: cover;
    margin: 0;
    background-color: var(--background-color-light-2);
  }
  .link-card {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-top: 0.75rem;
    padding: 0.75rem;
    border: 1px solid var(--background-color-light-2);
    border-radius: 1rem;
    color: inherit;
    transition: background-color 0.15s;
  }
  .link-card:hover {
    background-color: var(--background-color-light-2);
  }
  .favicon {
    flex-shrink: 0;
    display: grid;
    place-items: center;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 0.6rem;
    background-color: var(--color-ui-5);
    color: var(--color-syntax-2);
    font-weight: bold;
    font-size: 1.1rem;
  }
  .link-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .link-title {
    color: var(--font-color);
    line-height: 1.35;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .link-host {
    font-size: 0.8rem;
    color: var(--muted);
  }
  .rsvp {
    margin: 0.5rem 0 0;
  }
  .hashtags {
    display: flex;
    flex-wrap: wrap;
    column-gap: 0.6rem;
    margin-top: 0.6rem;
    font-size: 0.85rem;
  }
  .full-date {
    margin: 1rem 0 0;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--background-color-light-2);
    font-size: 0.85rem;
    color: var(--muted);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1.5rem;
    margin-top: 0.6rem;
    margin-left: -0.5rem;
  }
  .action {
    width: auto;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.25rem 0.5rem;
    border-radius: 999px;
    background: none;
    font-family: inherit;
    font-size: 0.8rem;
    color: var(--muted);
  }
  .action:hover {
    background-color: var(--background-color-light-2);
    color: var(--font-color-link);
  }
  .hidden {
    display: none;
  }
  @media (max-width: 480px) {
    .post {
      --avatar: 2.5rem;
      padding: 0.85rem 0.75rem;
    }
  }
</style>
