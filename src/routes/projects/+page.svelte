<script>
  import PostCardList from "#lib/PostCardList.svelte";
  let { data } = $props();
</script>

<svelte:head>
  <title>Projects and Apps</title>
</svelte:head>

<div class="container has-text-centered h-feed">
  <div class="section">
    <h1 class="p-name">Projects, Utility Apps &amp; other Resources⚙️</h1>
    <p>
      This is a list of some of my current or past projects, as well as some
      useful resources that I compiled. Go check them out!
    </p>
  </div>
  {#each data.sections as section}
    <div class="section content">
      <h2>{section.section}</h2>
      <PostCardList posts={section.values} />
    </div>
  {/each}
</div>
