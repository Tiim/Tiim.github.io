<script>
  import { asset } from "$app/paths";
  import AboutCard from "./AboutCard.svelte";
  import PubDate from "./pub-date.svelte";
  import WebmentionForm from "./WebmentionForm.svelte";
  import Webmentions from "./Webmentions.svelte";
  import { absoluteUrl } from "./url.js";

  let { site, description = "", about = null, outro } = $props();

  const ogImage = $derived(absoluteUrl(site.cover_image));

  /** @type {HTMLElement} */
  let contentElement;

  // SvelteKit reuses this component when navigating between posts, so this has
  // to run again for every new content. Effects run after the DOM is updated.
  $effect(() => {
    if (site.html) renderDiagrams(contentElement);
  });

  /** @param {HTMLElement} container */
  async function renderDiagrams(container) {
    const nodes = [...container.querySelectorAll("pre.mermaid")];
    if (nodes.length === 0) return;
    try {
      const mermaid = (await import("mermaid")).default;
      mermaid.initialize({ startOnLoad: false, theme: "dark" });
      // The user may have left the page while mermaid was loading. Diagrams
      // that are already rendered are skipped by mermaid.
      await mermaid.run({ nodes: nodes.filter((node) => node.isConnected) });
    } catch (error) {
      console.error("Could not render the mermaid diagrams", error);
    }
  }

  // Helper to add base path only to relative URLs
  function resolveUrl(url) {
    if (!url) return url;
    // If URL has a protocol (http:, https:, etc.), return as-is
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url)) {
      return url;
    }
    // Otherwise, prepend base path
    return asset(url.replace(/^\//, ""));
  }
</script>

<svelte:head>
  <title>{site.title} - Tim Bachmann</title>
  <meta property="og:title" content={site.title || "Tim Bachmann"} />
  <meta property="og:type" content="article" />
  {#if description}
    <meta property="og:description" content={description} />
  {/if}
  {#if site.date}
    <meta property="article:published_time" content={site.date} />
  {/if}
  {#if site.date || site.modified}
    <meta
      property="article:modified_time"
      content={site.modified || site.date}
    />
  {/if}
  <meta property="article:author" content="Tim Bachmann" />
  {#each site.tags as tag}
    <meta property="article:tag" content={tag} />
  {/each}
  {#if ogImage}
    <meta property="og:image" content={ogImage} />
  {/if}
</svelte:head>

<div>
  <article class="container h-entry">
    <h1><span class="p-name">{site.title || ""}</span></h1>
    {#if !site.published}
      <p class="notification">This site is not published!</p>
    {/if}

    <p class="tags">
      {#each site.tags as tag}
        <a class="tag p-category" href={`/tags/${tag}`}>
          {tag}
        </a>
      {/each}
    </p>

    <div class="by">
      <address class="author">
        by <a class="u-author" href="/" rel="author">Tim Bachmann</a>
      </address>
      <PubDate {site} />
    </div>

    {#if site.cover_image}
      <figure>
        <img class="u-featured" alt={site.title} src={resolveUrl(site.cover_image)} />
        {#if site.cover_image_txt}
          <figcaption>{site.cover_image_txt}</figcaption>
        {/if}
      </figure>
    {/if}

    {#if site.links}
      <blockquote class="links">
        <h2>Links</h2>
        <ul>
          {#each site.links as link}
            <li>{@html link}</li>
          {/each}
        </ul>
      </blockquote>
    {/if}
    <div class="e-content content" bind:this={contentElement}>
      {@html site.html}
    </div>

    {@render outro?.()}

    <Webmentions mentions={site.webmentions} comments={site.comments} />

    <!-- Clears the form when navigating between posts -->
    {#key site.slug}
      <WebmentionForm slug={site.slug} />
    {/key}

    <AboutCard {about} />

    <div class="post-details">
      {#if site.description}
        <p class="hidden p-summary">{site.description}</p>
      {/if}
      <a class="hidden u-url u-uid" href={`/${site.slug}`}>/{site.slug}</a>
    </div>
  </article>
</div>

<style>
  /* 45rem of text is about 75 characters per line */
  .container {
    max-width: calc(45rem + 2 * var(--padding-side));
  }
  figure {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    margin: 2rem 0;
  }
  figcaption {
    font-size: 0.8rem;
    color: var(--font-color-muted);
  }
  figure img {
    max-width: 100%;
    margin: 0;
  }
  .tags {
    justify-content: flex-start;
  }
  .notification {
    background-color: var(--color-ui-12);
    padding: 1rem;
    border-radius: 10px;
    text-align: center;
  }
  .by {
    font-size: 0.8rem;
    color: var(--font-color-light);
    margin-top: 0.5rem;
  }
  .by > * {
    display: inline-block;
    margin-right: 1rem;
  }
  .links {
    margin-bottom: 2rem;
  }
  .content {
    color: var(--font-color-muted);
    margin-top: 4rem;
    /* Long URLs and inline code would stick out of the column */
    overflow-wrap: break-word;
  }
  .hidden {
    display: none;
  }
</style>
