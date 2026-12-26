<script>
  import { onMount } from "svelte";
  import { afterNavigate, beforeNavigate, goto } from "$app/navigation";
  import { formatDate } from "#lib/date.js";
  import { getKind } from "#lib/kinds.js";
  import { loadSearch } from "#lib/search.js";

  let { data } = $props();

  const filters = [
    { label: "All", folder: "" },
    { label: "Blog", folder: "blog/" },
    { label: "Projects", folder: "projects/" },
    { label: "Pages", folder: "pages/" },
    { label: "Notes", folder: "mf2/" },
  ];

  let query = $state("");
  let folder = $state("");
  let search = $state.raw(null);
  let failed = $state(false);
  let urlTimer;

  const results = $derived(search && query.trim() ? search(query) : []);
  const tabs = $derived(
    filters
      .map((filter) => ({ ...filter, count: inFolder(filter.folder).length }))
      .filter((filter) => filter.count),
  );
  // The selected filter might have no results for a new query.
  const activeFolder = $derived(
    tabs.some((tab) => tab.folder === folder) ? folder : "",
  );
  const visible = $derived(inFolder(activeFolder));

  const status = $derived.by(() => {
    if (!query.trim()) return "";
    if (failed) return "The search could not be loaded.";
    if (!search) return "Loading…";
    if (!results.length) return `Nothing found for “${query.trim()}”.`;
    return `${visible.length} ${visible.length === 1 ? "result" : "results"}`;
  });

  function inFolder(prefix) {
    return results.filter((result) => result.slug.startsWith(prefix));
  }

  async function load() {
    failed = false;
    try {
      search = await loadSearch();
    } catch (err) {
      console.error(err);
      failed = true;
    }
  }

  onMount(load);

  // The query is read here and not from `page.url`, because the search
  // parameters are not available while prerendering.
  afterNavigate(({ type, to }) => {
    // Caused by updateUrl(), the input might have changed again since.
    if (type === "goto") return;
    const q = to?.url.searchParams.get("q") ?? "";
    // Keep what was typed before the page was hydrated.
    if (q || type !== "enter") query = q;
  });

  // A pending update would navigate back to this page.
  beforeNavigate(() => clearTimeout(urlTimer));

  function updateUrl() {
    const q = query.trim();
    goto(q ? `/search?q=${encodeURIComponent(q)}` : "/search", {
      replaceState: true,
      keepFocus: true,
      noScroll: true,
    });
  }

  function oninput() {
    clearTimeout(urlTimer);
    urlTimer = setTimeout(updateUrl, 300);
  }

  function onsubmit(event) {
    event.preventDefault();
    clearTimeout(urlTimer);
    updateUrl();
  }
</script>

<svelte:head>
  <title>Search - Tim Bachmann</title>
  <meta
    name="description"
    content="Search all blog posts, projects, pages and notes."
  />
</svelte:head>

{#snippet highlighted(parts)}
  {#each parts as { text, match }}{#if match}<mark>{text}</mark
      >{:else}{text}{/if}{/each}
{/snippet}

{#snippet resultList(posts)}
  <ol class="results">
    {#each posts as post (post.slug)}
      {@const kind = getKind(post)}
      <li class="card">
        <div class="info">
          <span class="kind">
            <span aria-hidden="true">{kind.icon}</span>
            {kind.label}
          </span>
          {#if post.date}
            <time datetime={new Date(post.date).toISOString()}>
              {formatDate(post.date)}
            </time>
          {/if}
        </div>
        <h2>
          <a href={`/${post.slug}`}>
            {#if post.titleParts}
              {@render highlighted(post.titleParts)}
            {:else}
              {post.title}
            {/if}
          </a>
        </h2>
        {#if post.snippetParts}
          <p>{@render highlighted(post.snippetParts)}</p>
        {:else if post.description}
          <p>{post.description}</p>
        {/if}
        {#if post.tags?.length}
          <div class="hashtags">
            {#each post.tags as tag}
              <a href={`/tags/${tag}`}>#{tag}</a>
            {/each}
          </div>
        {/if}
      </li>
    {/each}
  </ol>
{/snippet}

<div class="container search-page">
  <h1>Search 🔍</h1>

  <form role="search" action="/search" {onsubmit}>
    <!-- svelte-ignore a11y_autofocus -->
    <input
      type="search"
      name="q"
      aria-label="Search this site"
      placeholder="Search posts, projects and notes"
      autocomplete="off"
      autofocus
      bind:value={query}
      {oninput}
    />
  </form>

  <noscript>
    <p>
      The search needs JavaScript. You can <a href="/tags">browse all tags</a>
      instead.
    </p>
  </noscript>

  <p class="status" role="status">{status}</p>
  {#if failed && query.trim()}
    <button type="button" class="retry" onclick={load}>Try again</button>
  {/if}

  {#if results.length}
    <div class="filters" role="group" aria-label="Filter results">
      {#each tabs as tab (tab.folder)}
        <button
          type="button"
          class={{ active: activeFolder === tab.folder }}
          aria-pressed={activeFolder === tab.folder}
          onclick={() => (folder = tab.folder)}
        >
          {tab.label}
          <span class="count">{tab.count}</span>
        </button>
      {/each}
    </div>
    {@render resultList(visible)}
  {:else if !query.trim() || search || failed}
    <section>
      <h2>Popular tags</h2>
      <div class="tags">
        {#each data.popularTags as tag}
          <a class="tag" href={`/tags/${tag}`}>{tag}</a>
        {/each}
        <a class="tag" href="/tags">All tags →</a>
      </div>
    </section>
    {#if !query.trim()}
      <section>
        <h2>Recent blog posts</h2>
        {@render resultList(data.recent)}
      </section>
    {/if}
  {/if}
</div>

<style>
  .search-page {
    max-width: 52rem;
  }
  input {
    padding: 0.9rem 1.1rem;
    border: 2px solid var(--background-color-light-2);
    border-radius: 0.75rem;
    font-family: inherit;
    font-size: 1.1rem;
    color-scheme: dark;
  }
  input::placeholder {
    color: var(--muted);
    opacity: 1;
  }
  input:focus {
    border-color: var(--color-syntax-1);
  }
  .status {
    min-height: 1.5em;
    margin: 0.75rem 0;
    color: var(--muted);
    overflow-wrap: anywhere;
  }
  .retry {
    width: auto;
    padding: 0.5rem 1rem;
    font-family: inherit;
  }
  .filters {
    display: flex;
    overflow-x: auto;
    margin-bottom: 1rem;
    border-bottom: 1px solid var(--background-color-light-2);
  }
  .filters button {
    flex: 0 0 auto;
    width: auto;
    padding: 0.7rem 1rem;
    border-radius: 0;
    background: none;
    font-family: inherit;
    font-size: 0.9rem;
    color: var(--muted);
    border-bottom: 3px solid transparent;
  }
  .filters button:hover,
  .filters button:focus-visible {
    background-color: var(--background-color-light);
    color: var(--font-color);
  }
  .filters button.active {
    color: var(--font-color);
    font-weight: bold;
    border-bottom-color: var(--color-syntax-1);
  }
  .count {
    font-weight: normal;
    color: var(--muted);
  }
  section {
    margin-top: 2rem;
  }
  section > h2 {
    font-size: 1.1rem;
  }
  .tags {
    justify-content: flex-start;
  }
  .results {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .results li {
    padding: 1rem 1.25rem;
    overflow-wrap: anywhere;
  }
  .info {
    display: flex;
    justify-content: space-between;
    gap: 0.6rem;
    font-size: 0.85rem;
  }
  .kind {
    font-weight: bold;
  }
  time {
    color: var(--muted);
  }
  .results h2 {
    margin: 0.5rem 0;
    font-size: 1.05rem;
  }
  .results p {
    margin: 0.5rem 0;
    font-size: 0.9rem;
    color: var(--font-color-muted);
  }
  mark {
    border-radius: 0.2rem;
    background-color: rgba(184, 119, 219, 0.35);
    color: var(--font-color);
  }
  .hashtags {
    display: flex;
    flex-wrap: wrap;
    column-gap: 0.6rem;
    font-size: 0.85rem;
  }
</style>
