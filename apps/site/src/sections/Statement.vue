<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { litProgress, wordOpacity } from "../lib/word-light";

/** The sentence, word by word; `g` marks the green words. */
const WORDS = [
  ..."Your page, your fonts, your colours. Parrot just brings"
    .split(" ")
    .map((w) => ({ w, g: false })),
  { w: "the", g: true },
  { w: "conversation.", g: true },
];

const block = ref<HTMLElement | null>(null);
const opacity = ref(WORDS.map(() => 0.22));
let ticking = false;

function paint() {
  ticking = false;
  if (!block.value) return;
  const r = block.value.getBoundingClientRect();
  const p = litProgress(r.top, r.height, innerHeight);
  opacity.value = WORDS.map((_, i) => wordOpacity(p, i, WORDS.length));
}
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(paint);
}

onMounted(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    opacity.value = WORDS.map(() => 1);
    return;
  }
  addEventListener("scroll", onScroll, { passive: true });
  paint();
});
onBeforeUnmount(() => removeEventListener("scroll", onScroll));
</script>

<template>
  <section class="band say" aria-label="Statement">
    <div class="wrap">
      <p ref="block">
        <template v-for="(word, i) in WORDS" :key="i"
          ><span
            class="wd"
            :class="{ g: word.g }"
            :style="{ '--o': opacity[i]!.toFixed(3) }"
            >{{ word.w }}</span
          >{{ i < WORDS.length - 1 ? " " : "" }}</template
        >
      </p>
    </div>
  </section>
</template>

<style scoped>
.wrap {
  max-width: 1100px;
}
p {
  font: 700 clamp(36px, 5.6vw, 78px) / 1.06 var(--font-display);
  letter-spacing: -0.03em;
}
.wd {
  opacity: var(--o, 0.22);
  transition: opacity 120ms linear;
}
.g {
  color: var(--green-text);
}
</style>
