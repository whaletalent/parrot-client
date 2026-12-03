<script setup lang="ts">
import { ref } from "vue";
import MockChat from "../components/MockChat.vue";
import ParrotLogo from "../components/ParrotLogo.vue";
import type { Line } from "../lib/conversation";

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
  <section id="top" class="band hero" aria-labelledby="hero-title">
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
        <div class="bg"></div>
        <ParrotLogo class="mascot" />
        <MockChat
          class="chat"
          room="match-42"
          :script="SCRIPT"
          @unread="onUnread"
        />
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
.hero {
  padding-top: clamp(24px, 4vw, 56px);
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
  color: var(--green-2);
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

/* The green field with the chat, the mascot and the floating chips. */
.field {
  position: relative;
  height: clamp(540px, 62vw, 660px);
}
.bg {
  position: absolute;
  inset: 0;
  border-radius: 32px;
  background: var(--green);
  clip-path: inset(100% 0 0 0 round 32px);
  animation: reveal 1100ms var(--ease-io) 250ms forwards;
}
@keyframes reveal {
  to {
    clip-path: inset(0 0 0 0 round 32px);
  }
}
.bg::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: radial-gradient(
      circle at 1px 1px,
      rgb(255 255 255 / 0.16) 1px,
      transparent 1.5px
    )
    0 0 / 22px 22px;
}
.chat {
  position: absolute;
  left: 12%;
  right: 12%;
  top: 16%;
  bottom: 14%;
  opacity: 0;
  animation: up 800ms var(--ease-out) 900ms forwards;
}
.mascot {
  position: absolute;
  z-index: 2;
  width: 92px;
  left: 5%;
  top: -40px;
  transform-origin: 50% 90%;
  animation: bob 3.4s var(--ease-io) infinite alternate;
}
.chip {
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
  right: 12%;
  top: 4.5%;
  animation-delay: 1300ms, 1900ms;
}
.chip-pres {
  left: 12%;
  bottom: 3.5%;
  animation-delay: 1500ms, 2100ms;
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
  .chip-badge {
    right: 6%;
  }
  .chip-pres {
    left: 6%;
  }
  .chat {
    left: 6%;
    right: 6%;
  }
}
@media (max-width: 520px) {
  .facts {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px 16px;
  }
  .mascot {
    width: 70px;
    top: -26px;
  }
  .chip code {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .mascot,
  .chip {
    animation: none !important;
    opacity: 1;
  }
}
</style>
