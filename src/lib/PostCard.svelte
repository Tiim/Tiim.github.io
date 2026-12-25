<script>
  import Card from "./Card.svelte";

  let {
    post,
    /** Label the card with its type, for lists that mix different types */
    showKind = false,
  } = $props();

  // by content folder, which is the first part of the slug
  const kinds = {
    blog: { icon: "📝", label: "Blog post" },
    projects: { icon: "🚀", label: "Project", highlight: true },
    pages: { icon: "📄", label: "Page" },
  };

  const kind = $derived(showKind ? kinds[post.slug.split("/")[0]] : undefined);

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
  {kind}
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
