<script>
  import { formatDate } from "./date.js";

  let {
    /** From webmentions.server.js */
    mentions = [],
    /** From comments.server.js, written with the comment form the site used to have */
    comments = [],
  } = $props();

  // The classes are from https://indieweb.org/comments#How_to_markup
  const reactionTypes = [
    { type: "like", cls: "u-like", icon: "❤️", one: "like", many: "likes" },
    {
      type: "repost",
      cls: "u-repost",
      icon: "🔁",
      one: "repost",
      many: "reposts",
    },
    {
      type: "bookmark",
      cls: "u-bookmark",
      icon: "🔖",
      one: "bookmark",
      many: "bookmarks",
    },
  ];
  const responseTypes = {
    reply: { cls: "u-comment", verb: "replied" },
    rsvp: { cls: "u-rsvp", verb: "RSVP'd" },
    mention: { cls: "u-mention", verb: "mentioned this" },
  };

  const reactions = $derived(
    reactionTypes
      .map((kind) => ({
        ...kind,
        mentions: mentions.filter(({ type }) => type === kind.type),
      }))
      .filter((kind) => kind.mentions.length),
  );
  /** @param {HTMLImageElement} img */
  function hideIfBroken(img) {
    const hide = () => (img.hidden = true);
    // It may have failed before the page was hydrated.
    if (img.complete && img.naturalWidth === 0) hide();
    img.addEventListener("error", hide);
    return () => img.removeEventListener("error", hide);
  }

  const responses = $derived(
    [
      ...mentions.filter(({ type }) => responseTypes[type]),
      ...comments.map((comment) => ({ ...comment, type: "comment" })),
    ].sort((a, b) => (a.date?.getTime() ?? 0) - (b.date?.getTime() ?? 0)),
  );
</script>

{#snippet avatar(author)}
  <span class="avatar" aria-hidden="true">
    <!-- Stays visible if the photo is missing or does not load -->
    {Array.from(author.name)[0].toUpperCase()}
    {#if author.photo}
      {#key author.photo}
        <img
          class="u-photo"
          src={author.photo}
          alt=""
          loading="lazy"
          referrerpolicy="no-referrer"
          {@attach hideIfBroken}
        />
      {/key}
    {/if}
  </span>
{/snippet}

{#snippet text(paragraphs)}
  {#if paragraphs.length}
    <div class="text p-content">
      {#each paragraphs as paragraph}
        <p>{paragraph}</p>
      {/each}
    </div>
  {/if}
{/snippet}

{#snippet time(date)}
  <time class="dt-published" datetime={date.toISOString()}>
    {formatDate(date)}
  </time>
{/snippet}

{#snippet webmention({ url, type, rsvp, author, date, paragraphs })}
  <li class="{responseTypes[type].cls} h-cite">
    <div class="meta">
      <a class="author p-author h-card" href={author.url} rel="nofollow ugc">
        {@render avatar(author)}
        <span class="p-name">{author.name}</span>
      </a>
      <span>
        {responseTypes[type].verb}
        {#if rsvp}<strong class="p-rsvp">{rsvp}</strong>{/if}
      </span>
      <a class="u-url" href={url} rel="nofollow ugc">
        {#if date}{@render time(date)}{:else}link{/if}
      </a>
    </div>
    {@render text(paragraphs)}
  </li>
{/snippet}

{#snippet comment({ id, author, date, paragraphs, replies }, isReply = false)}
  <li class="u-comment h-cite" {id}>
    <div class="meta">
      <span class="author p-author h-card">
        {@render avatar(author)}
        <span class="p-name">{author.name}</span>
      </span>
      <span>{isReply ? "replied" : "commented"}</span>
      <a class="u-url" href="#{id}">{@render time(date)}</a>
    </div>
    {@render text(paragraphs)}
    {#if replies.length}
      <ol class="replies">
        {#each replies as reply (reply.id)}
          {@render comment(reply, true)}
        {/each}
      </ol>
    {/if}
  </li>
{/snippet}

{#if mentions.length || comments.length}
  <section class="webmentions" aria-labelledby="webmentions-title">
    <h2 id="webmentions-title">Responses</h2>

    {#each reactions as { type, cls, icon, one, many, mentions } (type)}
      <div class="reactions">
        <span class="count">
          <span aria-hidden="true">{icon}</span>
          {mentions.length}
          {mentions.length === 1 ? one : many}
        </span>
        <ul>
          {#each mentions as { url, author }}
            <li class="{cls} h-cite">
              <a class="u-url" href={url} rel="nofollow ugc" title={author.name}>
                <span class="p-author h-card">
                  {@render avatar(author)}
                  <span class="visually-hidden p-name">{author.name}</span>
                  <data class="u-url" value={author.url}></data>
                </span>
              </a>
            </li>
          {/each}
        </ul>
      </div>
    {/each}

    {#if responses.length}
      <ol class="responses">
        {#each responses as response}
          {#if response.type === "comment"}
            {@render comment(response)}
          {:else}
            {@render webmention(response)}
          {/if}
        {/each}
      </ol>
    {/if}
  </section>
{/if}

<style>
  .webmentions {
    margin-top: 4rem;
    overflow-wrap: anywhere;
  }
  h2 {
    font-size: 1.2rem;
  }
  ul,
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .reactions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 1rem;
    margin: 0.75rem 0;
  }
  .reactions ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  .reactions a {
    display: block;
    border-radius: 50%;
  }
  .reactions a:hover {
    outline: 2px solid var(--font-color-link-hover);
  }
  .count {
    font-size: 0.85rem;
    color: var(--muted);
  }
  .avatar {
    position: relative;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 50%;
    overflow: hidden;
    background-color: var(--background-color-light-2);
    color: var(--font-color-light);
    font-weight: bold;
  }
  .avatar img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    object-fit: cover;
  }
  /* The images in .container are display: block, even hidden ones. Svelte would
     remove the selector without :global, the attribute is only set in JS. */
  .avatar img:global([hidden]) {
    display: none;
  }
  .responses {
    margin-top: 1.5rem;
  }
  .responses li {
    padding: 1rem 0;
    border-top: 1px solid var(--background-color-light-2);
  }
  .responses .replies {
    margin: 1rem 0 0 1.1rem;
    padding-left: 1.1rem;
    border-left: 2px solid var(--background-color-light-2);
  }
  .responses .replies li {
    padding: 0.5rem 0;
    border-top: none;
  }
  .responses li:target > .meta .author {
    color: var(--font-color-link-hover);
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem 0.6rem;
    font-size: 0.85rem;
    color: var(--muted);
  }
  .author {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    font-weight: bold;
  }
  .text {
    margin-top: 0.5rem;
    color: var(--font-color-muted);
  }
  .text p {
    margin: 0.4rem 0;
    white-space: pre-line;
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
