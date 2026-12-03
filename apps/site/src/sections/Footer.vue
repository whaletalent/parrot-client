<script setup lang="ts">
import ParrotLogo from "../components/ParrotLogo.vue";
</script>

<template>
  <footer class="footer">
    <div class="wrap">
      <a class="brand" href="#top"><ParrotLogo class="logo" />Parrot</a>
      <span>MIT</span>
      <a href="https://github.com/whaletalent/parrot-client">GitHub</a>
      <span>Built with Vue, rendered as web components.</span>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  padding-block: 28px;
  font-size: 15px;
  color: var(--muted);
  padding-left: max(5vw, 16px);
  padding-right: max(5vw, 16px);
}
.wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  align-items: center;
}
a {
  text-decoration: none;
  font-weight: 600;
  color: var(--ink);
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font: 800 17px/1 var(--font-display);
  letter-spacing: -0.03em;
}
.logo {
  width: 20px;
  height: 23px;
}
</style>
