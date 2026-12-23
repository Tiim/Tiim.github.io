<script>
  import MarkdownSite from "#lib/MarkdownSite.svelte";

  /** @type {import('./$types').PageData} */
  let { data } = $props();
</script>

<MarkdownSite site={data.page} about={data.about} />
