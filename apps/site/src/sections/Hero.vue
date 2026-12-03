<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref } from "vue";
import MockChat from "../components/MockChat.vue";
import type { Line } from "../lib/conversation";

// Its own chunk: only wide screens load it, and only after the page is idle.
const LaserFlow = defineAsyncComponent(
  () => import("../components/LaserFlow.vue"),
);

const SCRIPT: readonly Line[] = [
  { who: "AN", text: "Round 3 starts in 10 seconds" },
  { who: "JO", text: "I'm drawing this time" },
  { who: "ME", text: "Last round was a cat, right?" },
  { who: "LU", text: "It was a toaster 😭" },
  { who: "AN", text: "Okay, guessing starts now" },
  { who: "JO", text: "Hint: it flies" },
  { who: "ME", text: "A parrot?" },
  { who: "JO", text: "Yes!! +120" },
];

/** The title, word by word: each line rises in on its own. */
const LINES = [
  [{ w: "A chat" }, { w: "room" }],
  [{ w: "for your" }, { w: "app," }],
  [{ w: "in one" }, { w: "tag.", tag: true }],
];

const unread = ref(2);
/** The window the laser lands on. */
const win = ref<HTMLElement | null>(null);
const hero = ref<HTMLElement | null>(null);
/** Where the beam falls, across the hero: just right of the window's middle,
 *  so it always lands on the window's top edge, whatever the layout. */
const beamAt = ref(0.6);
/**
 * The WebGL laser runs only where it is cheap to: a wide screen with a fine
 * pointer and motion allowed. It starts once the page has loaded and the
 * main thread is idle, so it never competes with the first paint. Everywhere
 * else (and until then) a CSS glow stands in, and it comes back if WebGL
 * turns out to be missing or the GPU drops the context.
 */
const laserOn = ref(false);
const laserFailed = ref(false);
let ro: ResizeObserver | undefined;
function startLaserWhenIdle() {
  const fits = matchMedia(
    "(min-width: 901px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  ).matches;
  if (!fits) return;
  const go = () => {
    const idle =
      window.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 200));
    idle(() => (laserOn.value = true), { timeout: 2500 });
  };
  if (document.readyState === "complete") go();
  else addEventListener("load", go, { once: true });
}
function placeBeam() {
  if (!hero.value || !win.value) return;
  const h = hero.value.getBoundingClientRect();
  const w = win.value.getBoundingClientRect();
  if (h.width > 0) beamAt.value = (w.left + w.width * 0.56 - h.left) / h.width;
}
onMounted(() => {
  placeBeam();
  ro = new ResizeObserver(placeBeam);
  if (hero.value) ro.observe(hero.value);
  if (win.value) ro.observe(win.value);
  startLaserWhenIdle();
});
onBeforeUnmount(() => ro?.disconnect());
const count = ref<HTMLElement | null>(null);

function onUnread(n: number) {
  unread.value = n;
  count.value?.animate([{ transform: "scale(1.3)" }, { transform: "none" }], {
    duration: 500,
    easing: "cubic-bezier(.23,1,.32,1)",
  });
}
</script>

<template>
  <section id="top" ref="hero" class="band hero" aria-labelledby="hero-title">
    <!-- The light falls from the top of the hero onto the demo window. -->
    <LaserFlow
      v-if="laserOn && !laserFailed"
      class="laser"
      aria-hidden="true"
      :surface="win"
      color="#15985d"
      :beam-position="beamAt"
      :intensity="2.2"
      :flare="1.8"
      :spread="1.8"
      :spill="1.3"
      :fog="0.55"
      :dust="1.6"
      :dpr="0.35"
      :fps="30"
      :dots="0"
      @unavailable="laserFailed = true"
    />
    <div class="wrap">
      <div>
        <h1
          id="hero-title"
          class="h1"
          aria-label="A chat room for your app, in one tag."
        >
          <span
            v-for="(line, li) in LINES"
            :key="li"
            class="ln"
            aria-hidden="true"
          >
            <template v-for="(word, wi) in line" :key="wi">
              <span
                class="w"
                :class="{ tag: word.tag }"
                :style="{ '--i': li * 2 + wi }"
                >{{ word.w }}</span>{{ wi < line.length - 1 ? " " : "" }}
            </template>
          </span>
        </h1>
        <p class="lede up" style="--d: 600ms">
          Parrot is a realtime chat you drop into any page. It loads at runtime,
          lives in its own shadow DOM, and wears your design, not ours.
        </p>
        <div class="cta up" style="--d: 720ms">
          <a class="btn btn-main" href="#design"
            >Try the playground <span class="arr" aria-hidden="true">→</span></a
          >
          <a class="btn btn-ghost" href="#how">Read the docs</a>
        </div>
        <div class="facts up" style="--d: 840ms">
          <div><b>1 tag</b><span>to embed</span></div>
          <div><b>47 KB</b><span>gzipped, all in</span></div>
          <div><b>0</b><span>build steps</span></div>
        </div>
      </div>
      <div class="field" aria-hidden="true">
        <div v-if="!laserOn || laserFailed" class="glow"></div>
        <div ref="win" class="win">
          <div class="bar">
            <i></i><i></i><i></i><span class="label">your-game.app</span>
          </div>
          <MockChat
            class="chat"
            dark
            room="match-42"
            :script="SCRIPT"
            @unread="onUnread"
          />
        </div>
        <div class="chip chip-badge">
          <span ref="count" class="count">{{ unread }}</span><code
            >&lt;parrot-unread-badge&gt;</code
          >
        </div>
        <div class="chip chip-pres">
          <span class="avs"
            ><span class="av" style="background: #e4574a">AN</span
            ><span class="av" style="background: #2f4858">JO</span
            ><span class="av" style="background: #c9a91f">LU</span></span
          ><code>&lt;parrot-presence&gt;</code>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The one dark section: the darkest ground of the palette, so the laser
   reads at its native strength. It slides up under the sticky nav (88px:
   14px + a 60px pill + 14px) and ends in rounded corners on the light page. */
.hero {
  --nav-h: 88px;
  color-scheme: dark;
  background: var(--bg);
  color: var(--ink);
  margin-top: calc(-1 * var(--nav-h));
  padding-top: calc(var(--nav-h) + clamp(24px, 4vw, 56px));
  border-radius: 0 0 clamp(24px, 3vw, 40px) clamp(24px, 3vw, 40px);
  overflow: clip;
  position: relative;
  isolation: isolate;
}
/* `.hero .laser`: outranks the component's own `position: relative`, whose
   lazy chunk's CSS lands after this. */
.hero .laser {
  position: absolute;
  inset: 0;
  z-index: -1;
  /* Fade the canvas in: it starts after load, and the beam drops in. */
  animation: fade-in 600ms var(--ease-out);
}
.wrap {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: clamp(32px, 5vw, 72px);
  align-items: center;
  min-height: min(calc(100svh - 120px), 780px);
}
.h1 {
  font-size: clamp(46px, 7vw, 96px);
  font-weight: 800;
}
.ln {
  display: block;
  overflow: hidden;
  padding-bottom: 0.08em;
  margin-bottom: -0.08em;
}
.w {
  display: inline-block;
  transform: translateY(108%);
  animation: rise 1000ms var(--ease-out) forwards;
  animation-delay: calc(var(--i) * 70ms + 120ms);
}
.tag {
  color: var(--green-text);
}
@keyframes rise {
  to {
    transform: none;
  }
}
.lede {
  font-size: clamp(18px, 1.6vw, 21px);
  color: var(--muted);
  max-width: 30em;
  margin-top: 26px;
}
.facts {
  display: grid;
  grid-template-columns: repeat(3, auto);
  justify-content: start;
  gap: 12px 40px;
  margin-top: 52px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
}
.facts b {
  display: block;
  font: 700 clamp(28px, 3vw, 38px) / 1 var(--font-display);
  letter-spacing: -0.03em;
}
.facts span {
  font-size: 14px;
  color: var(--muted);
}

/* The laser falls onto a dark app window; the badge and the presence
   chips float loose around it, like widgets placed elsewhere on a page. */
.field {
  position: relative;
  height: clamp(540px, 62vw, 660px);
}
/* The stand-in for the laser: a beam and its splash on the window's top
   edge, in CSS. Out of the flow, so it shifts nothing. */
.glow {
  position: absolute;
  left: 10%;
  right: 10%;
  top: calc(24% - 240px);
  height: 330px;
  pointer-events: none;
  background:
    radial-gradient(
      60% 22% at 56% 74%,
      rgb(150 255 205 / 0.85),
      rgb(21 152 93 / 0.5) 45%,
      transparent 75%
    ),
    radial-gradient(90% 40% at 56% 76%, rgb(21 152 93 / 0.35), transparent 70%),
    linear-gradient(
      90deg,
      transparent calc(56% - 2px),
      rgb(210 255 232 / 0.9) 56%,
      transparent calc(56% + 2px)
    );
  mask-image: linear-gradient(transparent, #000 40%);
}
.win {
  position: absolute;
  left: 10%;
  right: 10%;
  top: 24%;
  bottom: 6%;
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  background: var(--code-bg);
  box-shadow:
    0 0 0 1px rgb(255 255 255 / 0.06),
    0 40px 80px -36px rgb(8 30 18 / 0.7);
  overflow: hidden;
  opacity: 0;
  animation: up 800ms var(--ease-out) 300ms forwards;
}
.bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 14px 18px;
}
.bar i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--coral);
}
.bar i:nth-child(2) {
  background: var(--yellow);
}
.bar i:nth-child(3) {
  background: var(--green);
}
.label {
  margin-left: 8px;
  font: 500 12px/1 var(--font-mono);
  color: #7e8f83;
}
.chat {
  flex: 1;
  min-height: 0;
  margin: 0 10px 10px;
  border-radius: 14px;
  box-shadow: 0 0 0 1px #2e3a32;
}
.chip {
  /* The chips stay light: loose widgets on the dark page, like a badge in a
     host's header. */
  color-scheme: light;
  position: absolute;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 16px;
  background: var(--bg-2);
  color: var(--ink);
  font: 600 14px/1 var(--font-sans);
  box-shadow:
    0 1px 0 var(--line),
    0 18px 36px -18px rgb(10 30 20 / 0.5);
  opacity: 0;
  animation:
    pop 600ms var(--spring) forwards,
    float 4s ease-in-out infinite alternate;
}
.chip code {
  color: var(--muted);
  font-size: 12px;
}
.chip-badge {
  z-index: 2;
  right: 2%;
  top: calc(24% - 22px);
  animation-delay: 1300ms, 1900ms;
}
.chip-pres {
  z-index: 2;
  left: 2%;
  bottom: calc(6% - 22px);
  animation-delay: 1500ms, 2100ms;
}
@keyframes fade-in {
  from {
    opacity: 0;
  }
}
@keyframes pop {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@keyframes float {
  to {
    translate: 0 -8px;
  }
}
@media (max-width: 900px) {
  .wrap {
    grid-template-columns: 1fr;
    min-height: 0;
  }
  .field {
    height: 540px;
  }
  .win {
    left: 6%;
    right: 6%;
  }
  .chip-badge {
    right: 0;
  }
}
@media (max-width: 520px) {
  .facts {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px 16px;
  }
  .chip code {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .win,
  .chip {
    animation: none !important;
    opacity: 1;
  }
}
</style>
