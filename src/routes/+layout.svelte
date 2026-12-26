<script>
  import Header from "#lib/header/Header.svelte";
  import Footer from "#lib/footer/Footer.svelte";
  import "normalize.css";
  import "../app.css";

  let { data, children } = $props();
</script>

<div id="app">
  <Header />
  <div class="section content">
    {@render children()}
  </div>
  <div>
    <Footer {data} />
  </div>
</div>

<style>
  /* Keeps the footer at the bottom of the window on short pages */
  #app {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }
  .content {
    flex: 1 0 auto;
  }
</style>
