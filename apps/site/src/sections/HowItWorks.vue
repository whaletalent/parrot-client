<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { PARROT_URL } from "../config";
import { loadSnippet, placeSnippet, tokenSnippet } from "../lib/snippets";

const STEPS = [
  {
    title: "Load it",
    body: "One script from our CDN. No install, no build step, any framework.",
    code: loadSnippet(PARROT_URL),
  },
  {
    title: "Sign a token",
    body: "Your server says who the user is and which room they're in. Parrot trusts the signature, never the browser.",
    code: tokenSnippet(),
  },
  {
    title: "Place it",
    body: "Put the chat where it goes. Add a badge or a who's-online list anywhere else; they share one connection.",
    code: placeSnippet(),
  },
];

const steps = ref<HTMLElement[]>([]);
const current = ref(0);
/** What the pinned panel shows; lags `current` while the swap fades. */
const shown = ref(0);
const swapping = ref(false);
let swapTimer: ReturnType<typeof setTimeout> | undefined;
let io: IntersectionObserver | undefined;

function show(i: number) {
  if (i === current.value) return;
  current.value = i;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    shown.value = i;
    return;
  }
  swapping.value = true;
  clearTimeout(swapTimer);
  swapTimer = setTimeout(() => {
    shown.value = current.value;
    swapping.value = false;
  }, 220);
}

onMounted(() => {
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) show(Number((e.target as HTMLElement).dataset.i));
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  for (const el of steps.value) io.observe(el);
});
onBeforeUnmount(() => {
  io?.disconnect();
  clearTimeout(swapTimer);
});
</script>

<template>
  <section id="how" class="band steps" aria-labelledby="how-title">
    <div class="wrap">
      <div>
        <p class="kicker">How it works</p>
        <h2 id="how-title" class="h2">
          Three steps, and only one on the page.
        </h2>
        <ol class="steps-list">
          <li
            v-for="(s, i) in STEPS"
            :key="s.title"
            ref="steps"
            :data-i="i"
            class="step"
            :class="{ on: i === current }"
          >
            <span class="n" aria-hidden="true">{{ i + 1 }}</span>
            <h3>{{ s.title }}</h3>
            <p>{{ s.body }}</p>
            <p v-if="i === 1" class="note">
              The server rejects a token without <code>iat</code>, or one that
              lives longer than 5 minutes (<code>exp − iat ≤ 300</code>).
              Colours are <code>#rgb</code>, <code>#rrggbb</code>,
              <code>rgb()</code> or <code>hsl()</code>.
            </p>
            <p v-if="i === 2" class="note">
              <code>open</code> means the chat is visible: messages count as
              read only while it is set. Drop it while the chat is hidden.
            </p>
            <!-- eslint-disable-next-line vue/no-v-html -- built from our own escaped snippets -->
            <pre class="inline-code"><code v-html="s.code"></code></pre>
          </li>
        </ol>
      </div>
      <div class="code" aria-hidden="true">
        <div class="bar"><i></i><i></i><i></i></div>
        <!-- eslint-disable-next-line vue/no-v-html -- built from our own escaped snippets -->
        <pre :class="{ swap: swapping }" v-html="STEPS[shown]!.code"></pre>
      </div>
    </div>
  </section>
</template>

<style scoped>
.wrap {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(32px, 6vw, 96px);
}
.steps-list {
  list-style: none;
  margin: 48px 0 0;
  padding: 0;
}
.step {
  padding: 28px 0 28px 64px;
  position: relative;
  min-height: 42vh;
  border-top: 1px solid var(--line);
  opacity: 0.38;
  transition: opacity 400ms var(--ease-out);
}
.step.on {
  opacity: 1;
}
.n {
  position: absolute;
  left: 0;
  top: 26px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font: 700 18px/1 var(--font-display);
  box-shadow: inset 0 0 0 1.5px var(--line);
  transition:
    background-color 300ms ease,
    color 300ms ease,
    box-shadow 300ms ease;
}
.step.on .n {
  background: var(--green);
  color: #fff;
  box-shadow: none;
}
h3 {
  font-size: clamp(26px, 2.6vw, 34px);
  margin-bottom: 10px;
}
.step p {
  color: var(--muted);
  max-width: 26em;
}
.step .note {
  margin-top: 12px;
  font-size: 15px;
}
/* Desktop shows the pinned panel (decorative); the inline copy stays for
   screen readers and becomes visible on narrow screens. */
.inline-code {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.code {
  position: sticky;
  top: 110px;
  align-self: start;
  margin-top: 48px;
  border-radius: 24px;
  background: var(--code-bg);
  color: var(--code-ink);
  padding: 26px 26px 30px;
  min-height: 300px;
  overflow: hidden;
}
.bar {
  display: flex;
  gap: 7px;
  margin-bottom: 22px;
}
.bar i {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--forest);
}
.bar i:first-child {
  background: var(--coral);
}
.bar i:nth-child(2) {
  background: var(--yellow);
}
.bar i:nth-child(3) {
  background: var(--green);
}
.code pre {
  margin: 0;
  font: 500 14.5px/1.7 var(--font-mono);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  transition:
    opacity 220ms ease,
    filter 220ms ease,
    transform 220ms var(--ease-out);
}
.code pre.swap {
  opacity: 0;
  filter: blur(3px);
  transform: translateY(6px);
}
.steps :deep(.k) {
  color: #7fd3a5;
}
.steps :deep(.s) {
  color: var(--yellow);
}
.steps :deep(.c) {
  color: #7e8f83;
}
.steps :deep(.t) {
  color: #ff9d8f;
}
@media (max-width: 860px) {
  .wrap {
    grid-template-columns: 1fr;
  }
  .code {
    display: none;
  }
  .step {
    min-height: 0;
    opacity: 1;
    padding-left: 58px;
  }
  .inline-code {
    position: static;
    width: auto;
    height: auto;
    overflow: visible;
    clip-path: none;
    margin: 18px 0 0;
    padding: 18px;
    border-radius: 16px;
    background: var(--code-bg);
    color: var(--code-ink);
    font: 500 13.5px/1.65 var(--font-mono);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .inline-code code {
    font: inherit;
  }
}
</style>
