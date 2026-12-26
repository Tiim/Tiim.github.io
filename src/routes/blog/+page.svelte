<script>
  import { FA } from "#lib/fa.js";
  import PostCardList from "#lib/PostCardList.svelte";
  /** @type {import('./$types').PageData} */
  let { data } = $props();
</script>

<svelte:head>
  <title>Blog - Tim Bachmann</title>
</svelte:head>

<div class="container has-text-centered h-feed">
  <div class="section">
    <h1 class="p-name">Blog 📖</h1>
    <p>
      Subscribe to my blog via
      <a href="blog/rss.xml" target="_blank">
        <FA icon={["fa", "rss"]} class="icon is-small" /> RSS
      </a>
      or <a href="/tags">browse all tags</a>.
    </p>
  </div>
  <div class="section">
    <PostCardList posts={data.posts} />
  </div>
</div>
