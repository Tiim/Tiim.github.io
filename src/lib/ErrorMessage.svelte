<script>
  /** Content of the error pages: /404 and src/routes/+error.svelte */
  let { status, message } = $props();
</script>

<svelte:head>
  <title>{status} {message} - Tim Bachmann</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<div class="container has-text-centered">
  <h1>{status}</h1>
  <p>{message}</p>
  <p>
    <a href="/">← Back to the homepage</a> or
    <a href="/search">search this site</a>
  </p>
</div>
