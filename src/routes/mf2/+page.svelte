<script>
  import NoteEntry from "$lib/NoteEntry.svelte";

  export let data;

  const filters = [
    { type: "all", label: "All" },
    { type: "note", label: "Notes" },
    { type: "photo", label: "Photos" },
    { type: "reply", label: "Replies" },
    { type: "like", label: "Likes" },
    { type: "repost", label: "Reposts" },
    { type: "rsvp", label: "RSVPs" },
  ];

  let active = "all";

  $: counts = data.notes.reduce(
    (acc, n) => ({ ...acc, [n.type]: (acc[n.type] ?? 0) + 1 }),
    { all: data.notes.length },
  );
  $: visible = data.notes.filter((n) => active === "all" || n.type === active);
  $: years = visible.reduce((acc, note) => {
    const year = new Date(note.date).getFullYear();
    const group = acc.find((g) => g.year === year);
    if (group) group.notes.push(note);
    else acc.push({ year, notes: [note] });
    return acc;
  }, []);
</script>

<svelte:head>
  <title>Notes - Tim Bachmann</title>
  <meta property="og:title" content="Notes - Tim Bachmann" />
  <meta
    name="description"
    content="Short notes, replies, likes and photos posted to my site."
  />
</svelte:head>

<div class="container h-feed">
  <header class="has-text-centered">
    <h1 class="p-name">Notes 📒</h1>
    <p class="intro">
      Short-form posts, replies, likes and photos, published on my own site
      first via <a href="https://indieweb.org/">IndieWeb</a> protocols.
    </p>
    <div class="filters" role="group" aria-label="Filter by post type">
      {#each filters.filter((f) => counts[f.type]) as f}
        <button
          type="button"
          class:active={active === f.type}
          aria-pressed={active === f.type}
          on:click={() => (active = f.type)}
        >
          {f.label} <span class="count">{counts[f.type]}</span>
        </button>
      {/each}
    </div>
  </header>

  {#each years as group (group.year)}
    <section>
      <h2 class="year">{group.year}</h2>
      <ol class="feed">
        {#each group.notes as note (note.slug)}
          <li><NoteEntry {note} /></li>
        {/each}
      </ol>
    </section>
  {/each}
</div>

<style>
  .container {
    max-width: 48rem;
  }
  .intro {
    color: var(--font-color-muted);
  }
  .filters {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
    margin: 2rem 0 1rem;
  }
  .filters button {
    width: auto;
    padding: 0.3rem 0.8rem;
    border-radius: 999px;
    font-family: inherit;
    font-size: 0.85rem;
    background-color: var(--background-color-light-2);
  }
  .filters button:hover {
    background-color: var(--color-ui-6);
  }
  .filters button.active {
    background-color: var(--color-syntax-1);
    color: var(--color-ui-1);
  }
  .count {
    opacity: 0.7;
  }
  .year {
    font-size: 1.2rem;
    margin: 2.5rem 0 1rem;
    padding-bottom: 0.25rem;
    border-bottom: 1px dashed var(--line-color);
  }
  .feed {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
</style>
