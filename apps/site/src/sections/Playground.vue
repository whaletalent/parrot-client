<script setup lang="ts">
import { onMounted, onBeforeUnmount, reactive, ref, watch } from "vue";
import { PARROT_URL } from "../config";
import { presets, type PresetName } from "../playground/presets";
import {
  TOKEN_NAMES,
  applyValues,
  isColorToken,
  resetToken,
  sanitizeValue,
  type TokenName,
  type TokenValues,
} from "../playground/tokens";
import { copyCss } from "../playground/copy-css";
import { createTokenSource } from "../playground/token-source";
import { createDemoTokenFetcher } from "../playground/demo-token";

const wrapper = ref<HTMLElement | null>(null);
const chat = ref<HTMLElement | null>(null);
const values = reactive<TokenValues>({});
const preset = ref<PresetName | "">("Neutral");
const token = ref("");
const version = ref("");
const widgetFailed = ref(false);
const tokenUnavailable = ref(false);
const copyState = ref<"" | "copied" | "failed">("");

function setValues(next: TokenValues) {
  for (const n of TOKEN_NAMES) delete values[n];
  Object.assign(values, next);
}

function pickPreset(name: PresetName) {
  preset.value = name;
  setValues(presets[name]);
}

function onInput(name: TokenName, e: Event) {
  preset.value = "";
  const raw = (e.target as HTMLInputElement).value;
  values[name] = isColorToken(name) ? raw : sanitizeValue(raw);
}

function onReset(name: TokenName) {
  preset.value = "";
  setValues(resetToken(values, name));
}

watch(
  values,
  () => {
    if (wrapper.value) applyValues(wrapper.value, values);
  },
  { deep: true, flush: "post" },
);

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

async function onCopy() {
  try {
    await copyCss(values);
    copyState.value = "copied";
  } catch {
    copyState.value = "failed";
  }
  setTimeout(() => (copyState.value = ""), 2000);
}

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

onMounted(() => {
  loadWidget();
  void loadVersion();
  refresh();
  chat.value?.addEventListener("parrot:token-expiring", refresh);
});
onBeforeUnmount(() => {
  chat.value?.removeEventListener("parrot:token-expiring", refresh);
  source.stop();
});
</script>

<template>
  <section id="playground" aria-labelledby="playground-title">
    <h2 id="playground-title">Make it yours</h2>
    <p>
      Every colour, radius, font and gap is a CSS custom property. Change one
      and the chat below updates. Copy the CSS when it looks right.
    </p>

    <div class="toolbar">
      <div role="group" aria-label="Presets" class="presets">
        <button
          v-for="name in Object.keys(presets) as PresetName[]"
          :key="name"
          type="button"
          :aria-pressed="preset === name"
          @click="pickPreset(name)"
        >
          {{ name }}
        </button>
      </div>
      <button type="button" @click="onCopy">
        {{
          copyState === "copied"
            ? "Copied"
            : copyState === "failed"
              ? "Copy failed"
              : "Copy CSS"
        }}
      </button>
    </div>

    <div class="playground">
      <div class="controls">
        <div v-for="name in TOKEN_NAMES" :key="name" class="control">
          <label :for="`tok-${name}`">{{ name }}</label>
          <span
            v-if="values[name] === undefined && isColorToken(name)"
            class="default-state"
          >
            <button
              type="button"
              @click="
                values[name] = '#808080';
                preset = '';
              "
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
            :disabled="values[name] === undefined"
            :aria-label="`Reset ${name}`"
            @click="onReset(name)"
          >
            Reset
          </button>
        </div>
      </div>

      <div class="stage">
        <p v-if="widgetFailed" class="note" role="status">
          Parrot is unreachable
        </p>
        <p v-else-if="tokenUnavailable" class="note" role="status">
          Demo token unavailable, retrying…
        </p>
        <div ref="wrapper" class="widgets">
          <div class="widget-bar">
            <parrot-presence :token="token || undefined"></parrot-presence>
            <parrot-unread-badge
              :token="token || undefined"
            ></parrot-unread-badge>
          </div>
          <parrot-chat
            ref="chat"
            open
            :token="token || undefined"
          ></parrot-chat>
        </div>
        <p class="hint">Open this page in another tab to chat with yourself.</p>
        <p class="hint">
          The playground room is public and anonymous: anyone on this page can
          read what you send.
        </p>
        <p v-if="version" class="hint">Live version: {{ version }}</p>
      </div>
    </div>
  </section>
</template>
