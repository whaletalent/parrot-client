<script setup lang="ts">
import ParrotLogo from "../components/ParrotLogo.vue";
</script>

<template>
  <section class="band close" aria-labelledby="close-title">
    <div class="wrap">
      <div>
        <h2 id="close-title" class="h2">Put a parrot on your page.</h2>
        <p class="sub">
          One script, one tag, one signed token. Open the playground and send
          the first message.
        </p>
        <div class="cta">
          <a class="btn btn-main" href="#design"
            >Try the playground <span class="arr" aria-hidden="true">→</span></a
          >
          <a class="btn btn-ghost" href="https://github.com/whaletalent/parrot"
            >Read on GitHub</a
          >
        </div>
      </div>
      <ParrotLogo class="big" />
    </div>
  </section>
</template>

<style scoped>
.close {
  background: var(--green);
  color: #fff;
  position: relative;
  overflow: hidden;
}
.wrap {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 40px;
  align-items: end;
}
.h2 {
  font-size: clamp(44px, 6.6vw, 96px);
  max-width: 9em;
}
.sub {
  color: #d8f1e3;
}
.btn-main {
  background: #fff;
  color: var(--green);
}
@media (hover: hover) and (pointer: fine) {
  .btn-main:hover {
    background: #eaf7f0;
  }
}
.btn-ghost {
  color: #fff;
}
.big {
  width: clamp(140px, 18vw, 240px);
  transform-origin: 50% 90%;
  animation: bob 3.8s var(--ease-io) infinite alternate;
}
@media (max-width: 720px) {
  .wrap {
    grid-template-columns: 1fr;
  }
  .big {
    order: -1;
    width: 110px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .big {
    animation: none !important;
  }
}
</style>
