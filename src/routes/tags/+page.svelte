<script>
  let { data } = $props();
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
  <ul class="tags">
    {#each data.tags as { tag, count }}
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
</div>

<style>
  ul {
    list-style: none;
    max-width: 60rem;
    margin: 0 auto 3rem;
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
