<script>
  import MarkdownSite from "#lib/MarkdownSite.svelte";
  let { data } = $props();
  const pr = $derived(
    `https://github.com/Tiim/Tiim.github.io/tree/source/content/${data?.post?.slug}.md`,
  );
</script>

<MarkdownSite site={data.post} description={data.description} about={data.about}>
  {#snippet outro()}
    <div class="outro">
      <em>
        You found an error in this post? Open a
        <a href={pr}>pull request</a>.
      </em>
    </div>
  {/snippet}
</MarkdownSite>

<style>
  .outro {
    margin-top: 4em;
    font-size: 0.8em;
    color: var(--font-color-light);
  }
</style>
