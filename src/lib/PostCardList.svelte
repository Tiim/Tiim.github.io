<script>
  import PostCard from "#lib/PostCard.svelte";

  let {
    posts = [],
    /** Label blog posts, projects and pages, for lists that mix them */
    showKind = false,
  } = $props();
</script>

<div class="proj-wrap">
  {#each posts as post}
    <PostCard {post} {showKind} />
  {/each}
</div>

<!--TODO: create card-list component or something-->
<style>
  .proj-wrap {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 350px), 1fr));
    gap: 1rem;
    justify-items: stretch;
    align-items: stretch;
    justify-content: center;
  }
</style>
