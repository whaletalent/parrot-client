<script setup lang="ts">
import ParrotLogo from "../components/ParrotLogo.vue";
</script>

<template>
  <header class="nav">
    <div class="nav-in">
      <a class="brand" href="#top"><ParrotLogo class="logo" />Parrot</a>
      <nav class="links" aria-label="Primary">
        <a href="#how">How it works</a>
        <a href="#design">Design</a>
        <a href="#pieces">Pieces</a>
        <a href="#versions">Versions</a>
      </nav>
      <a class="btn btn-main" href="#design">Try the playground</a>
    </div>
  </header>
</template>

<style scoped>
.nav {
  position: sticky;
  top: env(safe-area-inset-top, 0px);
  z-index: 10;
  padding: 14px max(5vw, 16px);
}
.nav-in {
  max-width: 1240px;
  margin: auto;
  display: flex;
  align-items: center;
  gap: 28px;
  padding: 8px 8px 8px 18px;
  border-radius: 999px;
  background: color-mix(in oklab, var(--bg-2) 82%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 0 0 1px var(--line);
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font: 800 21px/1 var(--font-display);
  letter-spacing: -0.03em;
  text-decoration: none;
}
.logo {
  width: 26px;
  height: 30px;
}
.links {
  display: flex;
  gap: 26px;
  margin-right: auto;
  font-weight: 500;
  font-size: 15px;
}
.links a {
  text-decoration: none;
  color: var(--muted);
  background: linear-gradient(currentColor, currentColor) 0 100% / 0 1.5px
    no-repeat;
  padding-block: 4px;
  transition:
    background-size 250ms var(--ease-out),
    color 200ms ease;
}
.links a:hover {
  color: var(--ink);
  background-size: 100% 1.5px;
}
.btn {
  height: 44px;
  padding: 0 18px;
  font-size: 15px;
}
@media (max-width: 760px) {
  .links {
    display: none;
  }
  .brand {
    margin-right: auto;
  }
}
</style>
