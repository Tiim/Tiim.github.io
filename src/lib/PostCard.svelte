<script>
  import Card from "./Card.svelte";

  let { post } = $props();

  const linksHtml = $derived(
    Array.isArray(post.links) ? post.links : undefined,
  );
  const title = $derived(post.title || post.displayTitle || "");
  const links = $derived([{ href: `/${post.slug}`, text: "Read More..." }]);
  const image = $derived(
    post.cover_image
      ? { src: post.cover_image, alt: post.photos?.[0]?.alt || title }
      : undefined,
  );
</script>

<Card
  {title}
  {image}
  tags={post.tags}
  {links}
  {linksHtml}
  date={post.date}
  url={`/${post.slug}`}
>
  <div>
    {#if post.description}
      {post.description}
    {:else}
      {@html post.abstract}
    {/if}
  </div>
</Card>
