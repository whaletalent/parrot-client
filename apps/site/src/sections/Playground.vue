<script setup lang="ts">
import { onMounted, onBeforeUnmount, reactive, ref, watch } from "vue";
import { PARROT_URL } from "../config";
import { presets, type PresetName } from "../playground/presets";
import {
  TOKEN_NAMES,
  applyValues,
  isColorToken,
  type TokenValues,
} from "../playground/tokens";
import { copyCss } from "../playground/copy-css";

const wrapper = ref<HTMLElement | null>(null);
const chat = ref<HTMLElement | null>(null);
const values = reactive<TokenValues>({});
const preset = ref<PresetName | "">("Neutral");
const token = ref("");
const version = ref("");
const unreachable = ref(false);
const copied = ref(false);

function setValues(next: TokenValues) {
  for (const n of TOKEN_NAMES) delete values[n];
  Object.assign(values, next);
}

function pickPreset(name: PresetName) {
  preset.value = name;
  setValues(presets[name]);
}

function onInput(name: (typeof TOKEN_NAMES)[number], e: Event) {
  preset.value = "";
  values[name] = (e.target as HTMLInputElement).value;
}

watch(
  values,
  () => {
    if (wrapper.value) applyValues(wrapper.value, values);
  },
  { deep: true, flush: "post" },
);

async function fetchToken() {
  const res = await fetch(`${PARROT_URL}/demo/token`, { method: "POST" });
  if (!res.ok) throw new Error(`demo token ${res.status}`);
  token.value = ((await res.json()) as { token: string }).token;
}

async function onCopy() {
  await copyCss(values);
  copied.value = true;
  setTimeout(() => (copied.value = false), 1500);
}

function loadWidget() {
  const src = `${PARROT_URL}/v1/parrot.js`;
  if (document.querySelector(`script[src="${src}"]`)) return;
  const s = document.createElement("script");
  s.type = "module";
  s.src = src;
  s.onerror = () => (unreachable.value = true);
  document.head.append(s);
}

async function loadVersion() {
  try {
    const res = await fetch(`${PARROT_URL}/v1/manifest.json`);
    version.value = ((await res.json()) as { version: string }).version;
  } catch {
    unreachable.value = true;
  }
}

const refresh = () => void fetchToken().catch(() => (unreachable.value = true));

onMounted(() => {
  loadWidget();
  void loadVersion();
  refresh();
  chat.value?.addEventListener("parrot:token-expiring", refresh);
});
onBeforeUnmount(() =>
  chat.value?.removeEventListener("parrot:token-expiring", refresh),
);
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
        {{ copied ? "Copied" : "Copy CSS" }}
      </button>
    </div>

    <div class="playground">
      <div class="controls">
        <label v-for="name in TOKEN_NAMES" :key="name" class="control">
          <span>{{ name }}</span>
          <input
            :type="isColorToken(name) ? 'color' : 'text'"
            :value="values[name] ?? ''"
            :placeholder="isColorToken(name) ? undefined : 'default'"
            @input="onInput(name, $event)"
          />
        </label>
      </div>

      <div class="stage">
        <p v-if="unreachable" class="note" role="status">
          Parrot is unreachable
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
        <p v-if="version" class="hint">Live version: {{ version }}</p>
      </div>
    </div>
  </section>
</template>
