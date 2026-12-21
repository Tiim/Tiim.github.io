<script>
  import AboutCard from "$lib/AboutCard.svelte";
  import NoteEntry from "$lib/NoteEntry.svelte";
  export let data;

  $: note = data.post;
  $: title = note.title || note.displayTitle;
  $: image = note.photos?.[0]?.url;
</script>

<svelte:head>
  <title>{title} - Tim Bachmann</title>
  <meta property="og:title" content={title} />
  <meta property="og:type" content="article" />
  {#if data.description}
    <meta property="og:description" content={data.description} />
    <meta name="description" content={data.description} />
  {/if}
  {#if note.date}
    <meta property="article:published_time" content={note.date} />
  {/if}
  <meta property="article:author" content="Tim Bachmann" />
  {#each note.tags as tag}
    <meta property="article:tag" content={tag} />
  {/each}
  {#if image}
    <meta property="og:image" content={image} />
  {/if}
</svelte:head>

<div class="container">
  <nav class="back">
    <a href="/mf2">← All notes</a>
  </nav>
  <NoteEntry {note} full>
    <svelte:fragment slot="author">
      <AboutCard about={data.about} />
    </svelte:fragment>
  </NoteEntry>
</div>

<style>
  .container {
    max-width: 48rem;
  }
  .back {
    margin-bottom: 2rem;
    font-size: 0.9rem;
  }
</style>
