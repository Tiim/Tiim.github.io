<script>
  import mf2 from "$content/mf2.json";
  import NoteEntry from "$lib/NoteEntry.svelte";

  export let data;

  const tabs = [
    { label: "Posts", match: () => true },
    { label: "Replies", match: (n) => n.type === "reply" },
    { label: "Photos", match: (n) => n.type === "photo" },
    { label: "Likes", match: (n) => n.type === "like" },
    { label: "Reposts", match: (n) => n.type === "repost" },
  ];

  let active = tabs[0];

  $: available = tabs.filter((t) => data.notes.some(t.match));
  $: visible = data.notes.filter(active.match);
  $: oldest = data.notes.at(-1)?.date;
  $: since = oldest
    ? new Date(oldest).toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
      })
    : null;
  $: handle = "@" + new URL(mf2.url).hostname;
</script>

<svelte:head>
  <title>Notes - Tim Bachmann</title>
  <meta property="og:title" content="Notes - Tim Bachmann" />
  <meta
    name="description"
    content="Short notes, replies, likes and photos posted to my site."
  />
</svelte:head>

<div class="timeline h-feed">
  <section class="profile">
    <div class="banner"></div>
    <div class="profile-body">
      <div class="profile-top">
        <img class="profile-avatar" src={mf2.photo} alt={mf2.name} />
        <a class="follow" href="/follow">Follow</a>
      </div>
      <h1 class="p-name">{mf2.name}'s notes</h1>
      <p class="handle">{handle}</p>
      <p class="bio">
        {mf2.job_title}, swimmer and swim coach. Short-form posts, replies, likes
        and photos, published on my own site first via
        <a href="https://indieweb.org/">IndieWeb</a> protocols.
      </p>
      <p class="meta">
        <span>📍 {mf2.locality}, {mf2.country_name}</span>
        {#if since}<span>🗓️ Posting since {since}</span>{/if}
        <span><strong>{data.notes.length}</strong> posts</span>
      </p>
    </div>
    <nav class="tabs" aria-label="Filter posts">
      {#each available as tab}
        <button
          type="button"
          class:active={active === tab}
          aria-pressed={active === tab}
          on:click={() => (active = tab)}
        >
          {tab.label}
        </button>
      {/each}
    </nav>
  </section>

  <ol class="feed">
    {#each visible as note (note.slug)}
      <li><NoteEntry {note} /></li>
    {:else}
      <li class="empty">Nothing here yet.</li>
    {/each}
  </ol>
</div>

<style>
  .timeline {
    max-width: 40rem;
    margin: 0 auto;
    border: 1px solid var(--background-color-light-2);
    border-radius: 1rem;
    overflow: hidden;
    background-color: var(--color-ui-2);
  }
  .banner {
    height: 9rem;
    background:
      radial-gradient(
        circle at 20% 30%,
        rgba(184, 119, 219, 0.7),
        transparent 55%
      ),
      radial-gradient(
        circle at 80% 70%,
        rgba(37, 178, 188, 0.7),
        transparent 55%
      ),
      linear-gradient(120deg, var(--color-ui-5), var(--color-ui-3));
  }
  .profile-body {
    padding: 0 1.25rem;
  }
  .profile-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: -3rem;
  }
  .profile-avatar {
    width: 6rem;
    height: 6rem;
    border-radius: 50%;
    margin: 0;
    border: 4px solid var(--color-ui-2);
    background-color: var(--color-ui-2);
  }
  .follow {
    padding: 0.4rem 1.1rem;
    border-radius: 999px;
    background-color: var(--font-color);
    color: var(--color-ui-1);
    font-weight: bold;
    font-size: 0.9rem;
  }
  .follow:hover {
    background-color: var(--color-syntax-2);
    color: var(--color-ui-1);
  }
  h1 {
    font-size: 1.4rem;
    margin: 0.75rem 0 0;
    color: var(--font-color);
  }
  .handle {
    margin: 0;
    font-size: 0.9rem;
    color: var(--muted);
  }
  .bio {
    margin: 0.75rem 0;
    color: var(--font-color-muted);
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1.25rem;
    margin: 0 0 0.75rem;
    font-size: 0.85rem;
    color: var(--muted);
  }
  .meta strong {
    color: var(--font-color);
  }
  .tabs {
    display: flex;
    overflow-x: auto;
    border-bottom: 1px solid var(--background-color-light-2);
  }
  .tabs button {
    flex: 1 0 auto;
    width: auto;
    padding: 0.9rem 1rem;
    border-radius: 0;
    background: none;
    font-family: inherit;
    font-size: 0.9rem;
    color: var(--muted);
    border-bottom: 3px solid transparent;
  }
  .tabs button:hover {
    background-color: var(--background-color-light);
    color: var(--font-color);
  }
  .tabs button.active {
    color: var(--font-color);
    font-weight: bold;
    border-bottom-color: var(--color-syntax-1);
  }
  .feed {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .feed > li {
    border-bottom: 1px solid var(--background-color-light-2);
    transition: background-color 0.15s;
  }
  .feed > li:last-child {
    border-bottom: none;
  }
  .feed > li:hover {
    background-color: var(--background-color-light);
  }
  .empty {
    padding: 2rem;
    text-align: center;
    color: var(--muted);
  }
  @media (max-width: 40rem) {
    .timeline {
      border-radius: 0;
      border-left: none;
      border-right: none;
    }
  }
</style>
