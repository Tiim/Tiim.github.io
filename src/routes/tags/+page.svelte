<script>
  let { data } = $props();

  // Most tags are only used once, keep them from drowning out the others.
  const groups = $derived(
    [
      { title: "Main topics", tags: data.tags.filter((t) => t.count > 1) },
      { title: "Used once", tags: data.tags.filter((t) => t.count <= 1) },
    ].filter((group) => group.tags.length),
  );
</script>

<svelte:head>
  <title>Tags - Tim Bachmann</title>
  <meta
    name="description"
    content="All topics I write about, with the number of posts for each."
  />
</svelte:head>

<div class="container has-text-centered">
  <div class="section">
    <h1>Tags 🏷️</h1>
    <p>All blog posts, projects and notes by topic.</p>
  </div>
  {#each groups as group}
    <section>
      <h2>{group.title}</h2>
      <ul class="tags">
        {#each group.tags as { tag, count }}
          <li>
            <a
              class="tag"
              href={`/tags/${tag}`}
              aria-label={`${tag}, ${count} ${count === 1 ? "post" : "posts"}`}
            >
              {tag}
              <span class="count">{count}</span>
            </a>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
</div>

<style>
  section {
    max-width: 60rem;
    margin: 0 auto 3rem;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .tag {
    display: inline-block;
  }
  .tag:hover {
    background-color: var(--background-color-light-3);
    color: var(--font-color);
  }
  .count {
    margin-left: 0.25rem;
    font-size: 0.85rem;
    color: var(--font-color-muted);
  }
</style>
