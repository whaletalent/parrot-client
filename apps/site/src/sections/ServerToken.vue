<script setup lang="ts">
const code = `const token = await new SignJWT({
  room: "match-42",
  nick: "Ana",
  color: "#e4572e",
})
  .setProtectedHeader({ alg: "HS256" })
  .setIssuer("your-tenant")
  .setSubject("user-123")
  .setExpirationTime("10m")
  .sign(secret);`;
</script>

<template>
  <section aria-labelledby="token-title">
    <h2 id="token-title">Sign the token on your server</h2>
    <pre><code>{{ code }}</code></pre>
    <p>
      Name, colour and room come only from this token. Tokens are short-lived;
      when one is about to expire, Parrot fires
      <code>parrot:token-expiring</code> and you hand it a fresh one.
    </p>
  </section>
</template>
