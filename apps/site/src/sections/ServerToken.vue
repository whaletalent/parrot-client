<script setup lang="ts">
const code = `const token = await new SignJWT({
  room: "match-42",
  nick: "Ana",
  color: "#e4572e",
})
  .setProtectedHeader({ alg: "HS256" })
  .setIssuer("your-tenant")
  .setSubject("user-123")
  .setIssuedAt()
  .setExpirationTime("2m")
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
    <p>
      The server rejects a token without <code>iat</code>, or one that lives
      longer than 5 minutes (<code>exp − iat ≤ 300</code>). Colours are
      <code>#rgb</code>, <code>#rrggbb</code>, <code>rgb()</code> or
      <code>hsl()</code>.
    </p>
  </section>
</template>
