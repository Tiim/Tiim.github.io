<script>
  import Header from "#lib/header/Header.svelte";
  import Footer from "#lib/footer/Footer.svelte";
  import "normalize.css";
  import "../app.css";

  let { data, children } = $props();
</script>

<div id="app">
  <Header />
  <div class="section">
    {@render children()}
  </div>
  <div>
    <Footer {data} />
  </div>
</div>
