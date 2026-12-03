<script setup lang="ts">
import illustration from "../assets/put-a-parrot.svg";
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
          <a
            class="btn btn-ghost"
            href="https://github.com/whaletalent/parrot-client"
            >Read on GitHub</a
          >
        </div>
      </div>
      <img
        class="big"
        :src="illustration"
        alt=""
        width="640"
        height="500"
        loading="lazy"
        decoding="async"
      />
    </div>
  </section>
</template>

<style scoped>
/* The band is the text-bearing green: white on it is 5.04:1, the sub
   4.58:1, and the white ring 5.04:1. */
.close {
  --focus: #fff;
  background: var(--green-ink);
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
  color: #eaf7f0;
}
.btn-main {
  background: #fff;
  color: var(--green-ink);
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
  width: clamp(280px, 38vw, 540px);
  height: auto;
  align-self: center;
  animation: float 4.2s var(--ease-io) infinite alternate;
}
/* Straight up and down: a tilt would break the isometric grid. */
@keyframes float {
  to {
    transform: translateY(-10px);
  }
}
@media (max-width: 720px) {
  .wrap {
    grid-template-columns: 1fr;
  }
  .big {
    order: -1;
    width: min(100%, 420px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .big {
    animation: none !important;
  }
}
</style>
