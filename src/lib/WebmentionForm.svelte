<script>
  import { absoluteUrl } from "./url.js";

  // The same endpoint is advertised to other sites in src/app.html.
  const ENDPOINT = "https://backend.tiim.ch/webmention";

  let { slug } = $props();

  let source = $state("");
  let sending = $state(false);
  let message = $state("");
  let failed = $state(false);

  async function onsubmit(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    sending = true;
    message = "";
    failed = false;
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        body: new URLSearchParams(new FormData(form)),
      });
      if (response.ok) {
        message =
          "Thanks! Your page will be checked for the link, then I will take a look.";
        source = "";
      } else {
        failed = true;
        message = `That did not work: ${(await response.text()).trim()}`;
      }
    } catch (error) {
      // No readable response. Submit it as a normal form instead, sending the
      // same webmention twice is harmless.
      console.error(error);
      form.submit();
    } finally {
      sending = false;
    }
  }
</script>

<form class="webmention" action={ENDPOINT} method="post" {onsubmit}>
  <label for="webmention-source">
    Have you written a response to this? Let me know the URL:
  </label>
  <div class="row">
    <input
      id="webmention-source"
      type="url"
      name="source"
      placeholder="https://example.com/my-response"
      pattern="https?://.+"
      title="A URL starting with http:// or https://"
      required
      bind:value={source}
    />
    <input type="hidden" name="target" value={absoluteUrl(`/${slug}`)} />
    <button disabled={sending}>{sending ? "Sending…" : "Send"}</button>
  </div>
  <p class="hint">
    Your page has to link to this one. This sends a
    <a href="https://indieweb.org/Webmention">webmention</a>.
  </p>
  <p class={["status", { failed }]} role="status">{message}</p>
</form>

<style>
  .webmention {
    margin-top: 4rem;
    font-size: 0.8rem;
    color: var(--font-color-muted);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0.5rem 0;
  }
  input,
  button {
    border: 2px solid var(--background-color-light-2);
    font-family: inherit;
    font-size: 1rem;
  }
  input {
    flex: 1 1 15rem;
    width: auto;
    color-scheme: dark;
  }
  input::placeholder {
    color: var(--muted);
    opacity: 1;
  }
  input:focus,
  button:focus-visible {
    border-color: var(--color-syntax-1);
  }
  button {
    width: auto;
    padding: 0.5rem 1rem;
  }
  button:disabled {
    cursor: default;
    color: var(--muted);
  }
  .hint {
    margin: 0;
    color: var(--muted);
  }
  .status {
    margin: 0.5rem 0 0;
    overflow-wrap: anywhere;
  }
  .status.failed {
    color: var(--color-syntax-4);
  }
</style>
