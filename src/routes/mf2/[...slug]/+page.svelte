<script>
  import AboutCard from "#lib/AboutCard.svelte";
  import NoteEntry from "#lib/NoteEntry.svelte";
  import WebmentionForm from "#lib/WebmentionForm.svelte";
  import Webmentions from "#lib/Webmentions.svelte";
  import { absoluteUrl } from "#lib/url.js";
  let { data } = $props();

  const note = $derived(data.post);
  const title = $derived(note.title || note.displayTitle);
  const image = $derived(absoluteUrl(note.photos?.[0]?.url));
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

<div class="thread">
  <nav class="back">
    <a href="/mf2" aria-label="Back to all notes">←</a>
    <span>Post</span>
  </nav>
  {#if !note.title}
    <h1 class="visually-hidden">{note.displayTitle}</h1>
  {/if}
  <div class="post-wrap">
    <NoteEntry {note} full>
      <Webmentions mentions={note.webmentions} comments={note.comments} />
    </NoteEntry>
  </div>
</div>
<div class="about">
  <!-- Clears the form when navigating between notes -->
  {#key note.slug}
    <WebmentionForm slug={note.slug} />
  {/key}
  <AboutCard about={data.about} />
</div>

<style>
  .thread {
    max-width: 40rem;
    margin: 0 auto;
    border: 1px solid var(--background-color-light-2);
    border-radius: 1rem;
    overflow: hidden;
    background-color: var(--color-ui-2);
  }
  .back {
    display: flex;
    align-items: center;
    gap: 1.25rem;
    padding: 0.75rem 1.25rem;
    font-weight: bold;
    border-bottom: 1px solid var(--background-color-light-2);
  }
  .back a {
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    font-size: 1.2rem;
    color: var(--font-color);
  }
  .back a:hover {
    background-color: var(--background-color-light-2);
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .post-wrap {
    padding: 1.25rem;
  }
  .about {
    max-width: 40rem;
    margin: 0 auto;
    padding: 0 1rem;
  }
  @media (max-width: 40rem) {
    .thread {
      border-radius: 0;
      border-left: none;
      border-right: none;
    }
  }
</style>
