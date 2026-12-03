<script setup lang="ts">
// How it works: a pinned scene. Scrolling scrubs the panel in, reveals the
// three steps, then switches the active step at fixed marks; each switch
// moves the list and the panel's "camera" on the same spring. The motion is
// cloned from a reference scene (see .reanimate/how/spec.md); the windows
// are Parrot's own. Reduced motion, and screens too small to pin, get every
// step beside its window, at rest.
import { onBeforeUnmount, onMounted, ref } from "vue";
import { PARROT_URL } from "../config";
import { loadSnippet, placeSnippet, tokenSnippet } from "../lib/snippets";
import {
  SCENE,
  listOffset,
  phase,
  revealDelay,
  sceneAt,
} from "../lib/how-scroll";
import CodeWindow from "../components/CodeWindow.vue";
import MockChat from "../components/MockChat.vue";
import type { Line } from "../lib/conversation";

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

const GREETING: readonly Line[] = [
  { who: "JO", text: "Welcome in, Ana!" },
  { who: "ME", text: "Hi all, ready when you are" },
];
const PLACED: readonly Line[] = [
  { who: "LU", text: "gg, rematch?" },
  { who: "AN", text: "Same room, two minutes" },
];

/** The windows are drawn on a 600×560 canvas and scaled to the panel. */
const CANVAS = { w: 600, h: 560 };

/** Reveal units in reading order: title, body, note, inline code per step. */
const units: number[][] = [];
let n = 0;
for (let i = 0; i < STEPS.length; i++) {
  const count = i === 0 ? 3 : 4; // step 1 has no note
  units.push(Array.from({ length: count }, () => revealDelay(n++)));
}

const root = ref<HTMLElement | null>(null);
const intro = ref<HTMLElement | null>(null);
const track = ref<HTMLElement | null>(null);
const introH = ref(0);
const panel = ref<HTMLElement | null>(null);
const view = ref<HTMLElement | null>(null);
const list = ref<HTMLElement | null>(null);
const items = ref<HTMLElement[]>([]);
const scenes = ref<HTMLElement[]>([]);

/** Laid out in its final mode (pinned or static): the page below has its
 *  real offsets from here on, so a deep link can scroll. */
const emit = defineEmits<{ ready: [] }>();
let laidOut = false;

/** Pinned and scroll-driven; false renders the static layout. */
const live = ref(false);
const enter = ref(0);
const progress = ref(0);
const settle = ref(0);
const shown = ref(false);
const numbered = ref(false);
const numbersOut = ref(0);
const linesOut = ref(0);
const active = ref(0);
const ty = ref(0);
const fades = ref({ top: 0, bottom: 0 });
const fit = ref<number[]>([1, 1, 1]);
/** Step 1's chat connects shortly after the step comes up. */
const online = ref(true);

let raf = 0;
let onlineTimer: ReturnType<typeof setTimeout> | undefined;
let ro: ResizeObserver | undefined;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

const canPin = () => !reduce.matches && innerWidth >= 700 && innerHeight >= 600;

function measure() {
  introH.value = intro.value?.offsetHeight ?? 0;
  const boxes = live.value && panel.value ? [panel.value] : scenes.value;
  fit.value = scenes.value.map((s, i) => {
    const box = boxes[Math.min(i, boxes.length - 1)] ?? s;
    // Inner padding: the windows keep clear of the panel's edges.
    const pad = 2 * Math.min(48, Math.max(20, box.clientWidth * 0.06));
    return Math.min(
      (box.clientWidth - pad) / CANVAS.w,
      (box.clientHeight - pad) / CANVAS.h,
    );
  });
}

function frame() {
  raf = 0;
  if (!live.value || !track.value) return;
  const ph = phase(sceneAt(track.value.getBoundingClientRect().top));
  enter.value = ph.enter;
  progress.value = ph.progress;
  settle.value = ph.settle;
  numbersOut.value = ph.numbersOut;
  linesOut.value = ph.linesOut;
  numbered.value = ph.numbered;
  if (ph.shown !== shown.value) {
    shown.value = ph.shown;
    if (ph.shown && ph.active === 0) connect();
  }
  if (ph.active !== active.value) {
    active.value = ph.active;
    if (ph.active === 0) connect();
  }
  const li = items.value[active.value];
  if (li && list.value && view.value) {
    const viewH = view.value.clientHeight;
    const last = items.value[items.value.length - 1]!;
    const listH = last.offsetTop + last.offsetHeight;
    // Room below the last step, so every step can rise to the top.
    const off = listOffset(
      li.offsetTop,
      listH + viewH - last.offsetHeight,
      viewH,
    );
    ty.value = -off;
    fades.value = {
      top: off > 0 ? 53 : 0,
      bottom: listH - off > viewH + 1 ? 53 : 0,
    };
  }
}
const schedule = () => {
  if (!raf) raf = requestAnimationFrame(frame);
};

function connect() {
  online.value = false;
  clearTimeout(onlineTimer);
  onlineTimer = setTimeout(() => (online.value = true), 1200);
}

function setMode() {
  const next = canPin();
  if (next !== live.value) {
    live.value = next;
    if (!next) {
      clearTimeout(onlineTimer);
      online.value = true;
    }
  }
  requestAnimationFrame(() => {
    measure();
    frame();
    if (!laidOut) {
      laidOut = true;
      emit("ready");
    }
  });
}

onMounted(() => {
  setMode();
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", setMode);
  reduce.addEventListener("change", setMode);
  ro = new ResizeObserver(() => {
    measure();
    schedule();
  });
  if (root.value) ro.observe(root.value);
});
onBeforeUnmount(() => {
  removeEventListener("scroll", schedule);
  removeEventListener("resize", setMode);
  reduce.removeEventListener("change", setMode);
  ro?.disconnect();
  cancelAnimationFrame(raf);
  clearTimeout(onlineTimer);
});

/** Where each scene's camera sits relative to the active step. */
const sceneState = (i: number) =>
  i === active.value ? "on" : i < active.value ? "past" : "next";
</script>

<template>
  <section
    id="how"
    ref="root"
    class="how"
    :class="{
      live,
      static: !live,
      shown: live && shown,
      numbered: live && numbered,
      leaving: live && linesOut > 0,
      'n-leaving': live && numbersOut > 0,
    }"
    :style="
      live
        ? {
            '--len': `${SCENE.length - SCENE.lead}px`,
            '--intro': `${introH}px`,
            '--out': linesOut,
            '--nout': numbersOut,
            '--prog': progress,
          }
        : undefined
    "
    aria-labelledby="how-title"
  >
    <div ref="intro" class="intro">
      <p class="kicker">How it works</p>
      <h2 id="how-title" class="h2">Three steps, and only one on the page.</h2>
    </div>
    <div ref="track" class="track">
      <div class="stage">
        <div
          ref="panel"
          class="panel"
          :data-active="active"
          :style="live ? { '--enter': enter, '--settle': settle } : undefined"
          aria-hidden="true"
        >
          <div
            v-for="(_, i) in STEPS"
            :key="i"
            ref="scenes"
            class="scene"
            :class="`scene-${i + 1}`"
            :data-state="live ? sceneState(i) : 'on'"
            :style="{ '--fit': fit[i] }"
          >
            <div class="canvas">
              <template v-if="i === 0">
                <CodeWindow
                  class="cw cw-1"
                  :html="STEPS[0]!.code"
                  label="index.html"
                />
                <MockChat
                  class="chat chat-1"
                  room="match-42"
                  :loop="false"
                  :status="online ? 'online' : 'connecting'"
                >
                  <p class="hint">
                    {{ online ? "You're in. Say hi." : "Opening match-42…" }}
                  </p>
                </MockChat>
              </template>
              <template v-else-if="i === 1">
                <CodeWindow
                  class="cw cw-2"
                  :html="STEPS[1]!.code"
                  label="server.ts"
                />
                <MockChat
                  class="chat chat-2"
                  room="match-42"
                  :script="GREETING"
                  :loop="false"
                >
                  <p class="notice">
                    <span class="dot"></span>Signed in as <b>Ana</b>
                  </p>
                </MockChat>
              </template>
              <template v-else>
                <div class="page">
                  <div class="page-h">
                    <span class="site">your-game</span>
                    <span class="links"><i></i><i></i><i></i></span>
                    <span class="badge"
                      ><span class="count">3</span
                      ><code>unread-badge</code></span
                    >
                    <span class="pres"
                      ><span class="avs"
                        ><span class="av" style="background: #e4574a">AN</span
                        ><span class="av" style="background: #2f4858">JO</span
                        ><span class="av" style="background: #c9a91f"
                          >LU</span
                        ></span
                      ><code>presence</code></span
                    >
                  </div>
                  <div class="page-b">
                    <i class="blk w1"></i><i class="blk w2"></i
                    ><i class="blk w3"></i>
                  </div>
                </div>
                <CodeWindow
                  class="cw cw-3"
                  :html="STEPS[2]!.code"
                  label="match.html"
                />
                <MockChat
                  class="chat chat-3"
                  room="match-42"
                  :script="PLACED"
                  :loop="false"
                />
              </template>
            </div>
          </div>
        </div>

        <div class="col">
          <span class="ruler" aria-hidden="true"></span>
          <div
            ref="view"
            class="view"
            :style="
              live
                ? { '--ft': `${fades.top}px`, '--fb': `${fades.bottom}px` }
                : undefined
            "
          >
            <ol
              ref="list"
              class="list"
              :style="live ? { transform: `translateY(${ty}px)` } : undefined"
            >
              <li
                v-for="(s, i) in STEPS"
                :key="s.title"
                ref="items"
                class="step"
                :class="{ on: !live || i === active }"
                :style="{ '--k': i }"
              >
                <span class="n" aria-hidden="true">0{{ i + 1 }}</span>
                <h3 class="u">
                  <span class="ui" :style="{ '--d': `${units[i]![0]}ms` }">{{
                    s.title
                  }}</span>
                </h3>
                <p class="u u-p">
                  <span class="ui" :style="{ '--d': `${units[i]![1]}ms` }">{{
                    s.body
                  }}</span>
                </p>
                <p v-if="i === 1" class="u u-p note">
                  <span class="ui" :style="{ '--d': `${units[i]![2]}ms` }"
                    >The server rejects a token without <code>iat</code>, or one
                    that lives longer than 5 minutes (<code
                      >exp − iat ≤ 300</code
                    >). Colours are <code>#rgb</code>, <code>#rrggbb</code>,
                    <code>rgb()</code> or <code>hsl()</code>.</span
                  >
                </p>
                <p v-if="i === 2" class="u u-p note">
                  <span class="ui" :style="{ '--d': `${units[i]![2]}ms` }"
                    ><code>open</code> means the chat is visible: messages count
                    as read only while it is set. Drop it while the chat is
                    hidden.</span
                  >
                </p>
                <!-- The windows draw this code; the copy here is for screen
                   readers, and shows on narrow screens. -->
                <!-- eslint-disable-next-line vue/no-v-html -- built from our own escaped snippets -->
                <pre class="inline-code"><code v-html="s.code"></code></pre>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Spring-like settle of the reference's step switch: a critically damped
   spring (ω ≈ 9.2/s) sampled over 1 s. */
.how {
  --crit: linear(
    0,
    0.078 5%,
    0.235 10%,
    0.401 15%,
    0.549 20%,
    0.669 25%,
    0.762 30%,
    0.831 35%,
    0.882 40%,
    0.918 45%,
    0.944 50%,
    0.962 55%,
    0.974 60%,
    0.982 65%,
    0.988 70%,
    0.992 75%,
    0.995 80%,
    0.998 90%,
    1
  );
  /* The first line rises on a slow start; the rest on a long tail. */
  --reveal: cubic-bezier(0.3, 0.05, 0.25, 1);
  --reveal-tail: cubic-bezier(0.15, 0.8, 0.25, 1);
  /* Same edges as every .band: 5vw gutter, content capped at 1240px. */
  --gutter: max(5vw, 16px, env(safe-area-inset-left, 0px), (100% - 1240px) / 2);
  position: relative;
}
@property --ft {
  syntax: "<length>";
  inherits: false;
  initial-value: 0px;
}
@property --fb {
  syntax: "<length>";
  inherits: false;
  initial-value: 0px;
}

/* ---------- Pinned, scroll-driven ---------- */
.live {
  /* #how lands with the panel in and step 1 up: past the heading, and past
     the nav's scroll-padding too (the stage is pinned under the nav). */
  scroll-margin-top: calc(-1 * var(--intro, 0px) - var(--nav-h));
}
.live .intro {
  padding: clamp(56px, 8vw, 120px) var(--gutter) 0;
}
.live .track {
  height: calc(100svh + var(--len));
}
.live .stage {
  position: sticky;
  top: 0;
  height: 100svh;
  display: grid;
  grid-template-columns: minmax(0, 757fr) minmax(0, 535fr);
  gap: 20px;
  padding: clamp(84px, 11.1vh, 100px) var(--gutter);
  overflow: hidden;
}
.live .panel {
  position: relative;
  border-radius: 28px;
  overflow: hidden;
  /* Rises from below the fold, scrubbed by scroll. */
  transform: translateY(calc((1 - var(--enter)) * 90svh));
  transition: background-color 1000ms var(--crit);
}
.panel[data-active="0"] {
  background: var(--forest);
}
.panel[data-active="1"] {
  background: var(--green);
}
.panel[data-active="2"] {
  background: light-dark(#e1e8e2, #26322a);
}
.live .scene {
  position: absolute;
  inset: 0;
  transition:
    transform 1000ms var(--crit),
    opacity 450ms ease;
}
.live .scene[data-state="next"] {
  opacity: 0;
}
.live .scene[data-state="past"] {
  opacity: 0;
}
/* The camera: 1 → 2 zooms in, 2 → 3 zooms out. */
.live .scene-1[data-state="past"] {
  transform: scale(1.25);
}
.live .scene-2[data-state="next"] {
  transform: scale(0.8);
}
.live .scene-2[data-state="past"] {
  transform: scale(0.85);
}
.live .scene-3[data-state="next"] {
  transform: scale(1.15);
}
.canvas {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 600px;
  height: 560px;
  transform: translate(-50%, -50%) scale(var(--fit, 1));
}
.cw,
.chat,
.page {
  position: absolute;
}
/* The windows fly in from the upper right and settle, scrubbed. */
.live .canvas > * {
  translate: calc((1 - var(--settle)) * 160px) calc((1 - var(--settle)) * -90px);
  rotate: calc((1 - var(--settle)) * 5deg);
}
.live .canvas > :nth-child(2) {
  translate: calc((1 - var(--settle)) * 220px) calc((1 - var(--settle)) * -40px);
  rotate: calc((1 - var(--settle)) * -4deg);
}
.cw-1 {
  left: 0;
  top: 40px;
  width: 400px;
}
.chat-1 {
  left: 260px;
  top: 150px;
  width: 330px;
  height: 380px;
}
.cw-2 {
  left: 0;
  top: 10px;
  width: 400px;
}
.chat-2 {
  left: 280px;
  top: 170px;
  width: 310px;
  height: 380px;
}
.page {
  inset: 16px 8px;
  border-radius: 20px;
  background: var(--bg-2);
  color: var(--ink);
  box-shadow:
    0 0 0 1px var(--line),
    0 30px 60px -30px rgb(8 30 18 / 0.45);
  overflow: hidden;
}
.page-h {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--line);
  font: 600 14px/1 var(--font-sans);
}
.site {
  font: 700 17px/1 var(--font-display);
}
.links {
  display: flex;
  gap: 8px;
  margin-right: auto;
}
.links i,
.blk {
  display: block;
  height: 8px;
  width: 38px;
  border-radius: 99px;
  background: var(--line);
}
.badge,
.pres {
  display: flex;
  align-items: center;
  gap: 7px;
}
.badge code,
.pres code {
  color: var(--muted);
  font-size: 11px;
}
.page-b {
  display: grid;
  gap: 12px;
  padding: 24px 18px;
}
.blk {
  height: 12px;
}
.w1 {
  width: 220px;
  height: 22px;
}
.w2 {
  width: 160px;
}
.w3 {
  width: 190px;
}
.cw-3 {
  left: 18px;
  top: 190px;
  width: 330px;
}
.cw-3 :deep(pre) {
  font-size: 12.5px;
}
.chat-3 {
  left: 300px;
  top: 120px;
  width: 280px;
  height: 420px;
}
/* Step 3's header slides in with the camera, like a piece being placed. */
.live .scene-3 .page-h {
  transition:
    transform 1000ms var(--crit),
    opacity 450ms ease;
}
.live .scene-3:not([data-state="on"]) .page-h {
  transform: translateY(-100%);
  opacity: 0;
}
.live .scene-3:not([data-state="on"]) .count {
  transform: scale(0.4);
}
.count {
  transition: transform 600ms var(--spring) 300ms;
}
.hint,
.notice {
  margin: auto 0 0;
  align-self: center;
  font-size: 13px;
  color: var(--mu);
}
.notice {
  margin: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--rs);
}
.notice b {
  color: #e4574a;
}
.notice .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #e4574a;
}

/* The steps column: a ruler, the heading, then the list in a masked view. */
.col {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  column-gap: 10px;
}
.ruler {
  position: relative;
  grid-row: 1 / -1;
  background: repeating-linear-gradient(
      to bottom,
      var(--line) 0 1px,
      transparent 1px 7px
    )
    left / 8px 100% no-repeat;
}
/* Scroll progress: the same ticks in the primary colour, filled from the
   top as the reader moves through the steps. Scrubbed, so no transition. */
.ruler::after {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
      to bottom,
      var(--green-2) 0 1px,
      transparent 1px 7px
    )
    left / 8px 100% no-repeat;
  clip-path: inset(0 0 calc((1 - var(--prog, 0)) * 100%) 0);
}
.live .view {
  overflow: clip;
  mask-image: linear-gradient(
    transparent,
    #000 var(--ft),
    #000 calc(100% - var(--fb)),
    transparent
  );
  transition:
    --ft 1000ms var(--crit),
    --fb 1000ms var(--crit);
}
.list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.live .list {
  transition: transform 1000ms var(--crit);
}
.step {
  padding: 20px 20px 24px;
}
.live .step {
  opacity: 0.7;
  transition: opacity 1000ms var(--crit);
}
.live .step.on {
  opacity: 1;
}
.n {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  box-shadow: inset 0 0 0 1px var(--line);
  font: 500 14px/1 var(--font-sans);
  color: var(--muted);
}
.step.on .n {
  box-shadow: inset 0 0 0 1px currentColor;
  color: var(--green-text);
}
h3 {
  font-size: clamp(26px, 2.5vw, 36px);
  font-weight: 700;
  margin-top: 18px;
}
.u {
  display: block;
  overflow: clip;
  overflow-clip-margin: 4px;
}
.ui {
  display: block;
}
.u-p {
  margin-top: 12px;
  color: var(--muted);
  max-width: 28em;
}
.step .note {
  font-size: 15px;
}
.step:not(.on) .u-p {
  color: color-mix(in srgb, var(--muted) 80%, transparent);
}

/* Reveal: each unit rises out of its own clip, in reading order. */
.live .ui {
  --rise: 120%;
  transform: translateY(var(--rise));
  opacity: 0;
  transition:
    transform 450ms cubic-bezier(0.5, 0, 0.75, 0),
    opacity 450ms ease;
}
.live .u-p .ui {
  --rise: 1.9em;
}
.live.shown .ui {
  transform: none;
  opacity: 1;
  transition:
    transform 1400ms var(--reveal-tail) var(--d),
    opacity 1400ms var(--reveal-tail) var(--d);
}
.live.shown .step:first-child h3 .ui {
  transition:
    transform 1000ms var(--reveal),
    opacity 1000ms var(--reveal);
}
.live .n {
  opacity: 0;
  transition: opacity 200ms ease;
}
.live.numbered .n {
  opacity: 1;
  transition: opacity 550ms cubic-bezier(0.4, 0, 0.2, 1) calc(var(--k) * 230ms);
}
/* Leaving is scrubbed by scroll: no transition, the scroll is the clock. */
.live.shown.leaving .step .ui {
  transform: translateY(calc(var(--out) * var(--rise)));
  opacity: calc(1 - var(--out));
  transition: none;
}
.live.numbered.n-leaving .step .n {
  opacity: calc(1 - var(--nout));
  transition: none;
}

/* Visually hidden while the windows draw the code. */
.inline-code {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (max-width: 1000px) {
  .live .stage {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 0.85fr) minmax(0, 1fr);
    padding-top: 84px;
    padding-bottom: 32px;
  }
}

/* ---------- Static: reduced motion, or no room to pin ---------- */
.static {
  padding: clamp(56px, 8vw, 120px) var(--gutter);
}
.static .stage {
  max-width: 1240px;
  margin-inline: auto;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 40px 48px;
  align-items: center;
}
.static .panel,
.static .col,
.static .view,
.static .list {
  display: contents;
}
.static .ruler {
  display: none;
}
.static .intro {
  max-width: 1240px;
  margin: 0 auto 40px;
}
.static .scene {
  position: relative;
  grid-column: 1;
  aspect-ratio: 600 / 560;
  border-radius: 24px;
  overflow: hidden;
}
.static .scene-1 {
  grid-row: 1;
  background: var(--forest);
}
.static .scene-2 {
  grid-row: 2;
  background: var(--green);
}
.static .scene-3 {
  grid-row: 3;
  background: light-dark(#e1e8e2, #26322a);
}
.static .step {
  grid-column: 2;
  padding: 0;
}
.static .step:nth-child(1) {
  grid-row: 1;
}
.static .step:nth-child(2) {
  grid-row: 2;
}
.static .step:nth-child(3) {
  grid-row: 3;
}
@media (max-width: 699px) {
  .static .stage {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
  }
  .static .intro {
    margin-bottom: 32px;
  }
  .static .step,
  .static .scene {
    grid-column: 1;
    grid-row: auto;
  }
  .static .step:nth-child(1) {
    order: 1;
  }
  .static .scene-1 {
    order: 2;
  }
  .static .step:nth-child(2) {
    order: 3;
    margin-top: 28px;
  }
  .static .scene-2 {
    order: 4;
  }
  .static .step:nth-child(3) {
    order: 5;
    margin-top: 28px;
  }
  .static .scene-3 {
    order: 6;
  }
  /* Narrow: the code moves into the step, the window keeps the chat. */
  .static .scene {
    aspect-ratio: auto;
    padding: 16px;
  }
  .static .canvas {
    position: static;
    width: auto;
    height: auto;
    transform: none;
    display: grid;
    gap: 12px;
  }
  .static .cw {
    display: none;
  }
  .static .chat,
  .static .page {
    position: relative;
    inset: auto;
    left: auto;
    top: auto;
    width: auto;
    height: 340px;
  }
  .static .page {
    height: auto;
  }
  .static .page-b {
    display: none;
  }
  .static .scene-3 .page-h {
    flex-wrap: wrap;
  }
  .inline-code {
    position: static;
    width: auto;
    height: auto;
    overflow: visible;
    clip-path: none;
    margin: 16px 0 0;
    padding: 16px;
    border-radius: 16px;
    background: var(--code-bg);
    color: var(--code-ink);
    font: 500 13px/1.6 var(--font-mono);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .inline-code code {
    font: inherit;
  }
  .inline-code :deep(.k) {
    color: #7fd3a5;
  }
  .inline-code :deep(.s) {
    color: var(--yellow);
  }
  .inline-code :deep(.c) {
    color: #7e8f83;
  }
  .inline-code :deep(.t) {
    color: #ff9d8f;
  }
}
</style>
