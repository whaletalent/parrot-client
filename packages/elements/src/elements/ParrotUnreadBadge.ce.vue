<script setup lang="ts">
import { computed } from "vue";
import { STRINGS } from "../i18n";
import { useFragment } from "./use-fragment";

const props = defineProps<{
  max?: number | string;
  token?: string;
  server?: string;
}>();

const { state, lang } = useFragment(props);

const cap = computed(() => {
  const n = Number(props.max);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 99;
});
const label = computed(
  () => `${state.unread > cap.value ? `${cap.value}+` : state.unread}`,
);
const aria = computed(() => STRINGS[lang.value].unreadLabel(state.unread));
</script>

<template>
  <span
    part="badge"
    class="badge"
    role="status"
    :hidden="state.unread === 0"
    :aria-label="aria"
    >{{ label }}</span
  >
</template>

<style src="../theme.css"></style>

<style>
:host {
  display: inline-block;
}
.badge {
  display: inline-block;
  min-width: 1.5em;
  box-sizing: border-box;
  padding: 0 0.45em;
  font-family: var(--_font);
  font-size: var(--_font-size, 0.75em);
  line-height: 1.5em;
  text-align: center;
  color: var(--_accent-text);
  background: var(--_accent);
  border-radius: 999px;
}
.badge[hidden] {
  display: none;
}
</style>
