<script>
  import MarkdownSite from "#lib/MarkdownSite.svelte";

  let { data } = $props();
</script>

<MarkdownSite site={data.project} description={data.description} about={data.about} />
