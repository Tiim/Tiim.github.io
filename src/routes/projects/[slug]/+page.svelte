<script>
  import MarkdownSite from "#lib/MarkdownSite.svelte";

  let { data } = $props();
</script>

<MarkdownSite site={data.project} about={data.about} />
