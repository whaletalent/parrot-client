<script setup lang="ts">
import { LIMITS } from "@parrot/protocol";
import { computed, ref, useId } from "vue";
import type { Strings } from "../i18n";

const COUNTER_FROM = 450;

const props = defineProps<{
  t: Strings;
  online: boolean;
  /** Sends the text; returns true when it went out (then the field clears). */
  send: (text: string) => boolean;
}>();

const text = ref("");
const inputId = useId();
const length = computed(() => text.value.trim().length);
const canSend = computed(() => props.online && length.value > 0);

function submit() {
  if (canSend.value && props.send(text.value)) text.value = "";
}

function onKeydown(e: KeyboardEvent) {
  if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
  e.preventDefault();
  submit();
}
</script>

<template>
  <form part="composer" class="composer" @submit.prevent="submit">
    <label class="visually-hidden" :for="inputId">{{ t.inputLabel }}</label>
    <textarea
      :id="inputId"
      v-model="text"
      part="input"
      rows="1"
      :placeholder="t.placeholder"
      @keydown="onKeydown"
    />
    <span
      v-if="length > COUNTER_FROM"
      class="counter"
      :class="{ over: length > LIMITS.messageMax }"
      aria-live="polite"
      >{{ length }}/{{ LIMITS.messageMax }}</span
    >
    <button
      type="submit"
      part="send-button"
      :disabled="!canSend"
      :aria-label="t.send"
    >
      <slot name="send-icon" />
    </button>
  </form>
</template>

<style>
.composer {
  display: flex;
  align-items: flex-end;
  gap: var(--parrot-gap);
  padding: var(--parrot-gap);
  border-top: 1px solid var(--parrot-border);
}
textarea {
  flex: 1 1 auto;
  min-width: 0;
  resize: none;
  font: inherit;
  color: var(--parrot-text);
  background: var(--parrot-surface-raised);
  border: 1px solid var(--parrot-border);
  border-radius: var(--parrot-radius);
  padding: calc(var(--parrot-gap) * 0.75) var(--parrot-gap);
  field-sizing: content;
  max-height: 8lh;
}
.counter {
  align-self: center;
  font-size: 0.8em;
  color: var(--parrot-text-muted);
}
.counter.over {
  color: var(--parrot-danger);
}
button {
  font: inherit;
  cursor: pointer;
  color: var(--parrot-accent-text);
  background: var(--parrot-accent);
  border: 0;
  border-radius: var(--parrot-radius);
  padding: calc(var(--parrot-gap) * 0.75) calc(var(--parrot-gap) * 1.5);
}
button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
textarea:focus-visible,
button:focus-visible {
  outline: var(--parrot-focus-ring);
  outline-offset: 2px;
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
