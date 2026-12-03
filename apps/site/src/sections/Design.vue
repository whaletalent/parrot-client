<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from "vue";
import { PARROT_URL } from "../config";
import {
  TOKEN_NAMES,
  applyValues,
  isColorToken,
  resetToken,
  sanitizeValue,
  type TokenName,
  type TokenValues,
} from "../playground/tokens";
import { copyCss, toCss, type ColorScheme } from "../playground/copy-css";
import { createTokenSource } from "../playground/token-source";
import { createDemoTokenFetcher } from "../playground/demo-token";
import { segmentClip } from "../lib/segment";

const ACCENTS = [
  { name: "Parrot green", color: "#117f4c" },
  { name: "Coral", color: "#e4574a" },
  { name: "Slate", color: "#2f4858" },
  { name: "Forest", color: "#34463b" },
] as const;
const DEFAULT_RADIUS = 16;

const root = ref<HTMLElement | null>(null);
const wrapper = ref<HTMLElement | null>(null);
const chat = ref<HTMLElement | null>(null);
const values = reactive<TokenValues>({});
const mode = ref<ColorScheme>("light");
const token = ref("");
const version = ref("");
const widgetFailed = ref(false);
const tokenUnavailable = ref(false);
/** Mirrors the badge, to show a quiet zero while the badge hides. */
const unread = ref(0);
const onUnread = (e: Event) =>
  (unread.value = (e as CustomEvent<number>).detail);

function setValues(next: TokenValues) {
  for (const n of TOKEN_NAMES) delete values[n];
  Object.assign(values, next);
}

/* Accent: Parrot green is the default, so picking it clears the tokens. */
const accent = computed(() =>
  values["--parrot-accent"] === undefined
    ? ACCENTS[0].color
    : values["--parrot-accent"],
);
function pickAccent(color: string) {
  let next = resetToken(values, "--parrot-accent");
  next = resetToken(next, "--parrot-own-bubble");
  if (color !== ACCENTS[0].color)
    next = {
      ...next,
      "--parrot-accent": color,
      "--parrot-own-bubble": color,
    };
  setValues(next);
}

const radius = computed(() => {
  const n = parseFloat(values["--parrot-radius"] ?? "");
  return Number.isFinite(n) ? n : DEFAULT_RADIUS;
});
function onRadius(e: Event) {
  values["--parrot-radius"] = `${(e.target as HTMLInputElement).value}px`;
}

function onInput(name: TokenName, e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  values[name] = isColorToken(name) ? raw : sanitizeValue(raw);
}

watch(
  values,
  () => {
    if (wrapper.value) applyValues(wrapper.value, values);
  },
  { deep: true, flush: "post" },
);

/* Mode: the widget's light-dark() defaults follow the inherited color-scheme. */
const seg = ref<HTMLElement | null>(null);
const hlClip = ref("inset(0 50% 0 0 round 999px)");
function moveHighlight() {
  const pressed = seg.value?.querySelector<HTMLElement>(
    'button[aria-pressed="true"]',
  );
  if (seg.value && pressed)
    hlClip.value = segmentClip(
      seg.value.clientWidth,
      pressed.offsetLeft,
      pressed.offsetWidth,
    );
}
function pickMode(m: ColorScheme) {
  mode.value = m;
  requestAnimationFrame(moveHighlight);
}
let segObserver: ResizeObserver | undefined;

const css = computed(() => toCss(values, mode.value));

const copyLabel = ref("Copy CSS");
const labelSwap = ref(false);
const labelTimers: ReturnType<typeof setTimeout>[] = [];
function setLabel(text: string) {
  labelSwap.value = true;
  labelTimers.push(
    setTimeout(() => {
      copyLabel.value = text;
      labelSwap.value = false;
    }, 160),
  );
}
async function onCopy() {
  try {
    await copyCss(values, mode.value);
    setLabel("Copied");
  } catch {
    setLabel("Copy failed");
  }
  labelTimers.push(setTimeout(() => setLabel("Copy CSS"), 1800));
}

function sessionStore(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

// Sends the previous token on each refresh so the visitor keeps one identity.
const fetchToken = createDemoTokenFetcher({
  url: PARROT_URL,
  storage: sessionStore(),
});

const source = createTokenSource({
  fetchToken,
  onToken: (t) => (token.value = t),
  onUnavailable: (u) => (tokenUnavailable.value = u),
});

function loadWidget() {
  const src = `${PARROT_URL}/v1/parrot.js`;
  if (document.querySelector(`script[src="${src}"]`)) return;
  const s = document.createElement("script");
  s.type = "module";
  s.src = src;
  s.onerror = () => (widgetFailed.value = true);
  document.head.append(s);
}

async function loadVersion() {
  try {
    const res = await fetch(`${PARROT_URL}/v1/manifest.json`);
    version.value = ((await res.json()) as { version: string }).version;
  } catch {
    /* the version line is optional */
  }
}

const refresh = () => source.request();

/**
 * The widget, its token and the version line are for this section only:
 * start them when it comes within a screen or so of the viewport, so they
 * never hold up the hero (the widget's first run is a long task).
 */
let started = false;
let near: IntersectionObserver | undefined;
function start() {
  if (started) return;
  started = true;
  near?.disconnect();
  loadWidget();
  void loadVersion();
  refresh();
}

onMounted(() => {
  if (root.value) {
    near = new IntersectionObserver(
      (es) => es.some((e) => e.isIntersecting) && start(),
      { rootMargin: "1000px 0px" },
    );
    near.observe(root.value);
  }
  chat.value?.addEventListener("parrot:token-expiring", refresh);
  if (seg.value) {
    segObserver = new ResizeObserver(moveHighlight);
    segObserver.observe(seg.value);
  }
});
onBeforeUnmount(() => {
  chat.value?.removeEventListener("parrot:token-expiring", refresh);
  near?.disconnect();
  source.stop();
  segObserver?.disconnect();
  for (const t of labelTimers) clearTimeout(t);
});
</script>

<template>
  <section
    id="design"
    ref="root"
    class="band show"
    aria-labelledby="design-title"
  >
    <div class="wrap">
      <p class="kicker">The default design</p>
      <h2 id="design-title" class="h2">
        Looks finished with no CSS. Wears yours when you add it.
      </h2>
      <p class="sub">
        Every colour, radius and font is a custom property. Change one and the
        chat updates. Copy the CSS when it looks right.
      </p>
      <div class="show-grid">
        <div class="stage-col">
          <div
            ref="wrapper"
            class="stage"
            :style="{ colorScheme: mode }"
            :data-mode="mode"
          >
            <div class="widget-bar">
              <span class="piece">
                <parrot-presence
                  layout="avatars"
                  :token="token || undefined"
                ></parrot-presence>
                <code>&lt;parrot-presence&gt;</code>
              </span>
              <span class="piece badge-piece">
                <parrot-unread-badge
                  :token="token || undefined"
                  @parrot:unread="onUnread"
                ></parrot-unread-badge>
                <span v-if="unread === 0" class="zero" aria-hidden="true"
                  >0</span
                >
                <code>&lt;parrot-unread-badge&gt;</code>
              </span>
            </div>
            <parrot-chat
              ref="chat"
              open
              :token="token || undefined"
            ></parrot-chat>
          </div>
          <p v-if="widgetFailed" class="note" role="status">
            Parrot is unreachable
          </p>
          <p v-else-if="tokenUnavailable" class="note" role="status">
            Demo token unavailable, retrying…
          </p>
          <p class="hint">
            Open this page in another tab to chat with yourself.
          </p>
          <p class="hint">
            The playground room is public and anonymous: anyone on this page can
            read what you send.
          </p>
          <p v-if="version" class="hint">Live version: {{ version }}</p>
        </div>

        <div class="panel">
          <div class="ctl" role="group" aria-labelledby="ctl-mode">
            <h3 id="ctl-mode">Mode</h3>
            <div ref="seg" class="seg">
              <button
                v-for="m in ['light', 'dark'] as const"
                :key="m"
                type="button"
                :aria-pressed="mode === m"
                @click="pickMode(m)"
              >
                {{ m === "light" ? "Light" : "Dark" }}
              </button>
              <span class="hl" aria-hidden="true" :style="{ clipPath: hlClip }"
                ><span>Light</span><span>Dark</span></span
              >
            </div>
          </div>
          <div class="ctl" role="group" aria-labelledby="ctl-accent">
            <h3 id="ctl-accent">--parrot-accent</h3>
            <div class="sw">
              <button
                v-for="a in ACCENTS"
                :key="a.color"
                type="button"
                :style="{ '--c': a.color }"
                :aria-label="a.name"
                :aria-pressed="accent === a.color"
                @click="pickAccent(a.color)"
              ></button>
            </div>
          </div>
          <div class="ctl">
            <h3 id="ctl-radius">--parrot-radius</h3>
            <div class="rng-row">
              <input
                id="rad"
                class="rng"
                type="range"
                min="0"
                max="24"
                :value="radius"
                aria-labelledby="ctl-radius"
                aria-describedby="rad-out"
                @input="onRadius"
              />
              <output id="rad-out" for="rad">{{ radius }}px</output>
            </div>
          </div>

          <details class="every">
            <summary>Every token</summary>
            <div class="controls">
              <div v-for="name in TOKEN_NAMES" :key="name" class="control">
                <label :for="`tok-${name}`">{{ name }}</label>
                <span
                  v-if="values[name] === undefined && isColorToken(name)"
                  class="default-state"
                >
                  <button
                    :id="`tok-${name}`"
                    type="button"
                    class="mini"
                    @click="values[name] = '#808080'"
                  >
                    default
                  </button>
                </span>
                <input
                  v-else
                  :id="`tok-${name}`"
                  :type="isColorToken(name) ? 'color' : 'text'"
                  :value="values[name] ?? ''"
                  :placeholder="isColorToken(name) ? undefined : 'default'"
                  @input="onInput(name, $event)"
                />
                <button
                  type="button"
                  class="mini"
                  :disabled="values[name] === undefined"
                  :aria-label="`Reset ${name}`"
                  @click="setValues(resetToken(values, name))"
                >
                  Reset
                </button>
              </div>
            </div>
          </details>

          <pre class="css-out" aria-label="CSS for these settings">{{
            css
          }}</pre>
          <button class="btn copy" type="button" @click="onCopy">
            <span class="lbl" :class="{ swap: labelSwap }" aria-live="polite">{{
              copyLabel
            }}</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.show {
  --focus: var(--yellow);
  background: var(--forest);
  color: #eef1ec;
}
.show .kicker {
  color: var(--yellow);
}
.show .sub {
  color: #b9c6bd;
}
.show-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
  gap: clamp(28px, 4vw, 56px);
  margin-top: 48px;
  align-items: start;
}

/* The stage: the real widgets, on the colour scheme picked in Mode. */
.stage {
  border-radius: 28px;
  background: #2a3a30;
  padding: clamp(16px, 3vw, 36px);
  display: flex;
  flex-direction: column;
  gap: 14px;
  font-family: var(--font-sans);
}
.widget-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 46px;
  padding: 10px 14px;
  border-radius: 16px;
  background: light-dark(#ffffff, #1b241e);
  color: light-dark(#18221c, #eef1ec);
  font: 600 14px/1 var(--font-sans);
  box-shadow: 0 18px 36px -18px rgb(10 30 20 / 0.5);
}
.piece {
  display: flex;
  align-items: center;
  gap: 10px;
}
.piece code {
  color: light-dark(#56655b, #a3b0a7);
  font-size: 12px;
}
.badge-piece {
  margin-left: auto;
}
/* Stands in for the badge while it hides itself at zero. */
.zero {
  display: inline-grid;
  place-items: center;
  min-width: 24px;
  height: 24px;
  border-radius: 999px;
  box-shadow: inset 0 0 0 1.5px light-dark(#dfe3de, #2b372f);
  color: light-dark(#56655b, #a3b0a7);
  font: 700 13px/1 var(--font-sans);
}
@media (max-width: 520px) {
  .piece code {
    display: none;
  }
}
/* A fixed height: the widget fills its host with height: 100%. */
parrot-chat {
  display: block;
  height: 520px;
}
.hint,
.note {
  color: #b9c6bd;
  font-size: 15px;
  margin-top: 10px;
}
.note {
  color: #ffb3a8;
}

/* Controls */
.panel {
  display: flex;
  flex-direction: column;
  gap: 30px;
}
.ctl h3 {
  font: 600 15px/1 var(--font-sans);
  letter-spacing: 0;
  color: #b9c6bd;
  margin-bottom: 14px;
}
.seg {
  position: relative;
  display: inline-flex;
  padding: 5px;
  border-radius: 999px;
  background: #2a3a30;
}
.seg button,
.seg .hl span {
  position: relative;
  height: 42px;
  padding: 0 22px;
  border: 0;
  background: none;
  color: #dfe8e1;
  font: 600 15px/1 var(--font-sans);
  border-radius: 999px;
  cursor: pointer;
}
.seg .hl {
  position: absolute;
  inset: 5px;
  display: flex;
  pointer-events: none;
  transition: clip-path 320ms var(--ease-out);
}
.seg .hl span {
  display: grid;
  place-items: center;
  background: var(--yellow);
  color: var(--yellow-ink);
}
.sw {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.sw button {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 0;
  cursor: pointer;
  background: var(--c);
  box-shadow: inset 0 0 0 2px rgb(255 255 255 / 0.18);
  transition:
    transform 160ms var(--ease-out),
    box-shadow 200ms ease;
}
.sw button[aria-pressed="true"] {
  box-shadow:
    0 0 0 3px var(--forest),
    0 0 0 5px var(--yellow);
}
.sw button:active {
  transform: scale(0.92);
}
.rng-row {
  display: flex;
  align-items: center;
  gap: 16px;
}
.rng {
  width: 100%;
  max-width: 320px;
  accent-color: var(--yellow);
  height: 44px;
}
.rng-row output {
  font: 600 15px/1 var(--font-mono);
  color: #dfe8e1;
  min-width: 3.5em;
}

/* Every token: the full contract, one control each. */
.every summary {
  cursor: pointer;
  font-weight: 600;
  color: #dfe8e1;
  padding-block: 6px;
}
.controls {
  display: grid;
  gap: 8px;
  margin-top: 14px;
}
.control {
  display: grid;
  grid-template-columns: 1fr 7.5rem auto;
  align-items: center;
  gap: 8px;
  font: 500 13px/1.3 var(--font-mono);
  color: #c9d6cd;
}
.control input {
  width: 100%;
  min-height: 32px;
  font: 500 13px var(--font-mono);
  color: #eef1ec;
  background: #2a3a30;
  border: 1px solid #45594c;
  border-radius: 8px;
  padding: 0 8px;
}
.control input[type="color"] {
  padding: 2px;
}
.mini {
  min-height: 32px;
  width: 100%;
  padding: 0 10px;
  font: 600 13px/1 var(--font-sans);
  color: #dfe8e1;
  background: transparent;
  border: 1px solid #45594c;
  border-radius: 999px;
  cursor: pointer;
}
.mini:disabled {
  opacity: 0.4;
  cursor: default;
}

.css-out {
  margin: 0;
  padding: 18px;
  border-radius: 16px;
  background: var(--code-bg);
  color: #c9d6cd;
  font: 500 13px/1.6 var(--font-mono);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.copy {
  align-self: start;
  background: var(--yellow);
  color: var(--yellow-ink);
}
.copy .lbl {
  display: inline-block;
  transition:
    opacity 200ms ease,
    filter 200ms ease;
}
.copy .lbl.swap {
  opacity: 0;
  filter: blur(2px);
}
@media (max-width: 900px) {
  .show-grid {
    grid-template-columns: 1fr;
  }
}
</style>
