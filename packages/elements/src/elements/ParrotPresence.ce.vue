<script setup lang="ts">
import { computed } from "vue";
import { STRINGS } from "../i18n";
import { useFragment } from "./use-fragment";

const props = defineProps<{
  layout?: string;
  token?: string;
  server?: string;
}>();

const { state, lang } = useFragment(props);
const avatars = computed(() => props.layout === "avatars");
const t = computed(() => STRINGS[lang.value]);
</script>

<template>
  <ul
    class="presence"
    :class="{ avatars }"
    :lang="lang"
    :aria-label="t.presence"
  >
    <li
      v-for="u in state.users"
      :key="u.id"
      part="presence-item"
      :title="u.nick"
    >
      <span class="dot" :style="{ background: u.color }"></span>
      <template v-if="avatars">{{ u.nick.slice(0, 1).toUpperCase() }}</template>
      <template v-else>{{ u.nick }}</template>
    </li>
  </ul>
</template>

<style src="../theme.css"></style>

<style>
.presence {
  display: flex;
  flex-direction: column;
  gap: calc(var(--_gap) / 2);
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--_font);
  font-size: var(--_font-size);
  color: var(--_text);
}
.presence.avatars {
  flex-direction: row;
  flex-wrap: wrap;
}
li {
  display: flex;
  align-items: center;
  gap: calc(var(--_gap) / 2);
}
.avatars li {
  position: relative;
  justify-content: center;
  width: 2em;
  height: 2em;
  background: var(--_surface-raised);
  border: 1px solid var(--_border);
  border-radius: 50%;
}
.dot {
  width: 0.6em;
  height: 0.6em;
  flex: none;
  border-radius: 50%;
}
.avatars .dot {
  position: absolute;
  inset-block-end: 0;
  inset-inline-end: 0;
  border: 1px solid var(--_surface-raised);
}
</style>
