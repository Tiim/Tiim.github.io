<script>
  import socialMedia from "virtual:socialmedia";
  import { FA } from "#lib/fa.js";

  /** Lists the sites from content/socialmedia.json that have the given type */
  let { heading, type } = $props();

  const sites = $derived(
    socialMedia.filter((site) => site.type.includes(type)),
  );
</script>

<div class="container">
  <h1>{heading}</h1>
  <div class="wrap">
    <div class="grid">
      {#each sites as site}
        <a target="_blank" class="item" rel="me" href={site.link}>
          <span class="ico"><FA icon={site.icon} /></span>
          <div class="text">
            {site.site}
            {#if site.handle}
              <span class="handle">{site.handle}</span>
            {:else}
              <span class="handle">&nbsp;</span>
            {/if}
          </div>
        </a>
      {/each}
    </div>
  </div>
</div>

<style>
  h1 {
    text-align: center;
  }
  .wrap {
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 2rem 0;
  }
  .ico {
    font-size: 2rem;
  }
  .item {
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 1rem;
    gap: 1rem;
    border-radius: 1rem;
  }
  .text {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  .handle {
    font-size: 0.8rem;
    color: var(--font-color-muted);
  }
  /* Two columns, one on mobile */
  .grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-gap: 3rem;
    background-color: var(--color-ui-3);
    padding: 1rem;
    border-radius: 1rem;
  }
  @media (max-width: 40rem) {
    .grid {
      grid-template-columns: minmax(0, 1fr);
      grid-gap: 1rem;
    }
  }
</style>
