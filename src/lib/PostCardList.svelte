<script>
  import PostCard from "#lib/PostCard.svelte";
  import MicroPostCard from "#lib/MicroPostCard.svelte";

  let { posts = [] } = $props();
</script>

<div class="proj-wrap">
  {#each posts as post}
    {#if post.slug?.startsWith("mf2/")}
      <MicroPostCard {post} />
    {:else}
      <PostCard {post} />
    {/if}
  {/each}
</div>

<!--TODO: create card-list component or something-->
<style>
  .proj-wrap {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
    gap: 1rem;
    justify-items: stretch;
    align-items: stretch;
    justify-content: center;
  }
</style>
