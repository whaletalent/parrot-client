<script setup lang="ts">
import { computed, onMounted, ref, useId, watch } from "vue";
import {
  CATEGORIES,
  findEmoji,
  searchEmoji,
  type CategoryId,
  type Emoji,
} from "../emoji/data";
import {
  defaultStore,
  loadRecent,
  pushRecent,
  saveRecent,
} from "../emoji/recent";
import type { Strings } from "../i18n";

const props = defineProps<{
  t: Strings;
  /** Inserts the emoji; returns false when it did not fit. */
  insert: (char: string, byKeyboard: boolean) => boolean;
}>();
defineEmits<{ close: [] }>();

type Tab = CategoryId | "recent";

const store = defaultStore();
let recent = loadRecent(store);
/** What the Recent tab shows: a snapshot, so picks don't reshuffle it under the pointer. */
const recentShown: Emoji[] = recent.flatMap((c) => findEmoji(c) ?? []);

const tabs = computed(() => [
  ...(recentShown.length
    ? [{ id: "recent" as Tab, icon: "🕘", name: props.t.emojiRecent }]
    : []),
  ...CATEGORIES.map((c) => ({
    id: c.id as Tab,
    icon: c.icon,
    name: props.t.emojiCategories[c.id],
  })),
]);

const tab = ref<Tab>(tabs.value[0]!.id);
const query = ref("");
const active = ref(0);
const searching = computed(() => query.value.trim() !== "");

const shown = computed<readonly Emoji[]>(() => {
  if (searching.value) return searchEmoji(query.value);
  if (tab.value === "recent") return recentShown;
  return CATEGORIES.find((c) => c.id === tab.value)!.emoji;
});
const panelLabel = computed(() =>
  searching.value
    ? props.t.emojiSearch
    : tabs.value.find((x) => x.id === tab.value)!.name,
);
/** Polite count while searching; empty otherwise, so tabs don't chatter. */
const announcement = computed(() =>
  searching.value ? props.t.emojiResults(shown.value.length) : "",
);

const search = ref<HTMLInputElement | null>(null);
const grid = ref<HTMLElement | null>(null);
const panelId = useId();

onMounted(() => search.value?.focus());
// A new tab or query starts at the top, with its first emoji as the tab stop.
watch(shown, () => {
  active.value = 0;
  grid.value?.scrollTo(0, 0);
});

const items = () => [
  ...(grid.value?.querySelectorAll<HTMLButtonElement>(".em") ?? []),
];

/** Columns as laid out (the grid auto-fills its width); 8 without layout. */
function columns(all: HTMLElement[]): number {
  if (!grid.value?.clientWidth) return 8;
  const n = all.findIndex((b) => b.offsetTop !== all[0]!.offsetTop);
  return n === -1 ? all.length : n;
}

/** The index an arrow, Home or End key moves to (unclamped), if any. */
function move(key: string, i: number, last: number, cols: number) {
  return {
    ArrowLeft: i - 1,
    ArrowRight: i + 1,
    ArrowUp: i - cols,
    ArrowDown: i + cols,
    Home: 0,
    End: last,
  }[key];
}

function onGridKey(e: KeyboardEvent) {
  const all = items();
  const to = move(e.key, active.value, all.length - 1, columns(all));
  if (to === undefined) return;
  e.preventDefault();
  // Up from the first row goes back to the search field.
  if (to < 0 && e.key === "ArrowUp") return search.value?.focus();
  active.value = Math.max(0, Math.min(to, all.length - 1));
  all[active.value]?.focus();
}

function onSearchKey(e: KeyboardEvent) {
  // Enter is not a form submit here: it takes the first result.
  if (e.key === "Enter") {
    e.preventDefault();
    if (searching.value && shown.value[0]) choose(shown.value[0]);
  } else if (e.key === "ArrowDown" && shown.value.length) {
    e.preventDefault();
    items()[0]?.focus();
  }
}

function selectTab(id: Tab) {
  tab.value = id;
  query.value = "";
}

/** Tabs follow focus: arrows (wrapping), Home and End select as they move. */
function onTabKey(e: KeyboardEvent) {
  const ids = tabs.value.map((x) => x.id);
  const to = move(e.key, ids.indexOf(tab.value), ids.length - 1, 0);
  if (to === undefined || e.key === "ArrowUp" || e.key === "ArrowDown") return;
  e.preventDefault();
  const i = (to + ids.length) % ids.length;
  selectTab(ids[i]!);
  ((e.currentTarget as HTMLElement).children[i] as HTMLElement).focus();
}

function choose(e: Emoji, byKeyboard = true) {
  if (!props.insert(e.char, byKeyboard)) return;
  recent = pushRecent(recent, e.char);
  saveRecent(store, recent);
}

function pick(e: Emoji, i: number, ev: MouseEvent) {
  active.value = i;
  // `detail` is 0 for a click synthesised from Enter or Space.
  choose(e, ev.detail === 0);
}
</script>

<template>
  <div
    class="picker"
    role="dialog"
    :aria-label="t.emoji"
    @keydown.esc.stop.prevent="$emit('close')"
  >
    <input
      ref="search"
      v-model="query"
      class="search"
      type="text"
      autocomplete="off"
      spellcheck="false"
      :placeholder="t.emojiSearch"
      :aria-label="t.emojiSearch"
      :aria-controls="panelId"
      @keydown="onSearchKey"
    />
    <div class="tabs" role="tablist" :aria-label="t.emoji" @keydown="onTabKey">
      <button
        v-for="x in tabs"
        :key="x.id"
        type="button"
        role="tab"
        class="tab"
        :class="{ current: !searching && x.id === tab }"
        :aria-selected="x.id === tab"
        :aria-controls="panelId"
        :aria-label="x.name"
        :title="x.name"
        :tabindex="x.id === tab ? 0 : -1"
        @click="selectTab(x.id)"
      >
        <span aria-hidden="true">{{ x.icon }}</span>
      </button>
    </div>
    <div
      :id="panelId"
      ref="grid"
      class="grid"
      role="tabpanel"
      :aria-label="panelLabel"
      @keydown="onGridKey"
    >
      <button
        v-for="(e, i) in shown"
        :key="e.char"
        type="button"
        class="em"
        :aria-label="e.keywords[0]"
        :tabindex="i === active ? 0 : -1"
        @mousedown.prevent
        @click="pick(e, i, $event)"
      >
        {{ e.char }}
      </button>
      <p v-if="searching && !shown.length" class="none">
        {{ t.emojiResults(0) }}
      </p>
    </div>
    <p class="visually-hidden" aria-live="polite">{{ announcement }}</p>
  </div>
</template>

<style>
.picker {
  position: absolute;
  z-index: 1;
  inset-block-end: calc(100% + 6px);
  inset-inline-end: 12px;
  display: flex;
  flex-direction: column;
  width: min(328px, calc(100% - 24px));
  max-height: var(--_picker-max, 320px);
  box-sizing: border-box;
  padding: 8px;
  gap: 6px;
  background: var(--_surface);
  border-radius: var(--_radius);
  box-shadow:
    0 0 0 1px var(--_border),
    0 18px 40px -16px rgb(8 30 18 / 0.45);
}
@keyframes parrot-picker-in {
  from {
    opacity: 0;
    scale: 0.96;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .picker {
    /* Grows out of the emoji button (74px in from the edge, below). */
    transform-origin: calc(100% - 74px) calc(100% + 40px);
    animation: parrot-picker-in 160ms var(--_ease-out);
  }
}
.search {
  flex: none;
  box-sizing: border-box;
  width: 100%;
  min-height: 36px;
  padding: 6px 12px;
  font: inherit;
  font-size: 0.93em;
  color: var(--_text);
  background: var(--_surface-raised);
  border: 1px solid var(--_border);
  border-radius: calc(var(--_radius) * 0.6);
}
.search::placeholder {
  color: var(--_text-muted);
}
.tabs {
  flex: none;
  display: flex;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--_border);
}
.picker button {
  display: grid;
  width: auto;
  place-items: center;
  padding: 0;
  font: inherit;
  color: inherit;
  background: none;
  border: 0;
  cursor: pointer;
  /* Emoji fonts first, so platforms render colour glyphs, not text ones. */
  font-family:
    "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", var(--_font),
    sans-serif;
}
.tab {
  position: relative;
  flex: 1 1 0;
  height: 34px;
  font-size: 18px;
  line-height: 1;
  border-radius: calc(var(--_radius) * 0.5);
  opacity: 0.6;
}
.tab:hover,
.tab.current {
  opacity: 1;
}
.tab:hover {
  background: var(--_surface-raised);
}
/* The current tab: a short accent bar under its icon. */
.tab.current::after {
  content: "";
  position: absolute;
  inset: auto 30% -7px;
  height: 2px;
  border-radius: 2px;
  background: var(--_accent);
}
.grid {
  flex: 1 1 auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
  grid-auto-rows: 36px;
  align-content: start;
  min-height: 72px;
  height: 196px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
}
.em {
  height: 36px;
  font-size: 22px;
  line-height: 1;
  border-radius: calc(var(--_radius) * 0.5);
}
.em:hover {
  background: var(--_surface-raised);
}
.picker button:focus-visible,
.search:focus-visible {
  outline: var(--_focus-ring);
  outline-offset: -2px;
}
.none {
  grid-column: 1 / -1;
  margin: 0;
  padding: 24px 8px;
  text-align: center;
  font-size: 0.87em;
  color: var(--_text-muted);
}
</style>
