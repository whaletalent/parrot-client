<script setup lang="ts">
import { computed } from "vue";
import { STRINGS } from "../i18n";
import { initials } from "./initials";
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
      <!-- The initials are drawn, not read: each person is announced once,
           by nick, in both layouts. -->
      <span
        class="dot"
        aria-hidden="true"
        :data-initials="initials(u.nick)"
        :style="{ background: u.color }"
      ></span>
      <template v-if="avatars">
        <span class="initials" aria-hidden="true">{{ initials(u.nick) }}</span>
        <span class="visually-hidden">{{ u.nick }}</span>
      </template>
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
li {
  display: flex;
  align-items: center;
  gap: 8px;
}
/* Each person is a circle of their colour with their initials. */
.dot {
  display: grid;
  place-items: center;
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  color: #fff;
  box-shadow: 0 0 0 2px var(--_surface);
}
.dot::before {
  content: attr(data-initials);
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
}
/* Avatars: overlapping circles, the initial painted over its circle. */
.presence.avatars {
  flex-direction: row;
  flex-wrap: wrap;
  gap: 0;
}
.avatars li {
  position: relative;
  isolation: isolate;
  justify-content: center;
  width: 26px;
  height: 26px;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
}
.avatars li + li {
  margin-inline-start: -7px;
}
.avatars .dot {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: auto;
  height: auto;
}
.avatars .dot::before {
  content: none;
}
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
