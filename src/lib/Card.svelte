<script>
  let {
    title = "",
    image = null,
    linksHtml = [],
    links = [],
    tags = [],
    date = null,
    url = null,
    /** Type of content, e.g. { icon: "📝", label: "Blog post" } */
    kind = null,
    children,
  } = $props();
</script>

{#snippet published()}
  <time class="date dt-published" datetime={date}>
    {new Date(date).toLocaleDateString(
      undefined,
      kind ? { year: "numeric", month: "short", day: "numeric" } : undefined,
    )}
  </time>
{/snippet}

<article class={["card h-entry", { highlight: kind?.highlight }]}>
  {#if kind}
    <header>
      <span class="kind">
        <span aria-hidden="true">{kind.icon}</span>
        {kind.label}
      </span>
      {#if date}
        {@render published()}
      {/if}
    </header>
  {/if}
  <h3 class="card-header">
    {#if url}
      <a href={url} class="p-name u-url">{title}</a>
    {:else}
      <span class="p-name">{title}</span>
    {/if}
  </h3>
  {#if date && !kind}
    {@render published()}
  {/if}
  <div class="card-content">
    {#if image}
      <img class="u-featured" src={image?.src} alt={image?.alt || title + " title image"} />
    {/if}
    <div class="p-summary">
      {@render children?.()}
    </div>
    {#if tags && tags.length > 0}
      <div class="tags">
        {#each tags as tag}
          <a href={`/tags/${tag}`} class="tag p-category">
            {tag}
          </a>
        {/each}
      </div>
    {/if}
  </div>
  <div class="spacer"></div>
  <div class="links-wrap">
    {#if linksHtml && linksHtml.length > 0}
      <div class="links">
        {#each linksHtml as link}
          <span>{@html link}</span>
        {/each}
      </div>
    {/if}
    {#if links && links.length > 0}
      <div class="links">
        {#each links as link}
          <span><a href={link.href}>{link.text}</a></span>
        {/each}
      </div>
    {/if}
  </div>
</article>

<style>
  h3 {
    font-size: 1rem;
    margin-bottom: 0px;
  }
  .date {
    font-size: 0.8rem;
    color: var(--font-color-light);
    margin-top: 0.5rem;
  }
  .card {
    display: flex;
    flex-direction: column;
    justify-content: start;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    /* as high as the avatar in MicroPostCard, so the labels line up */
    min-height: 2rem;
    margin-top: 0.5rem;
    font-size: 0.85rem;
  }
  header .date {
    margin-top: 0;
    font-size: inherit;
  }
  .kind {
    font-weight: bold;
  }
  .highlight {
    box-shadow: inset 0 0 0 2px var(--color-syntax-1);
  }
  .highlight .kind {
    padding: 0.2rem 0.7rem;
    border-radius: 999px;
    background-color: var(--color-syntax-1);
    color: var(--color-ui-1);
  }
  .spacer {
    flex-grow: 1;
    min-height: 0px;
  }
  .card-content {
    padding: 1rem;
    text-align: left;
    overflow-wrap: break-word;
  }
  .links-wrap {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .links {
    display: flex;
    justify-content: space-between;
    min-height: 48px;
    gap: 1rem;
  }
  .links span {
    display: flex;
    flex-basis: 0;
    flex-grow: 1;
    flex-shrink: 0;
    justify-content: center;
    align-items: center;
    background-color: var(--background-color-light-2);
    border-radius: 0.5rem;
  }
  img {
    max-width: 100%;
  }
</style>
