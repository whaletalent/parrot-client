<script setup lang="ts">
import { PARROT_URL } from "../config";

// A literal closing script tag would end this SFC block early.
const CLOSE = "<" + "/script>";
const code = `<script type="module" src="${PARROT_URL}/v1/parrot.js">${CLOSE}
<parrot-chat token="eyJhbGciOi…" open></parrot-chat>`;
</script>

<template>
  <section aria-labelledby="embed-title">
    <h2 id="embed-title">Embed</h2>
    <pre><code>{{ code }}</code></pre>
    <p>
      That's the whole integration on the page. The rest happens on your server.
    </p>
    <p>
      <code>open</code> means the chat is visible: messages count as read only
      while it is set. Drop it while the chat is hidden.
    </p>
  </section>
</template>
