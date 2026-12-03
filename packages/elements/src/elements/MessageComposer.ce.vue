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
  gap: 8px;
  padding: 12px;
  border-top: 1px solid var(--_border);
}
textarea {
  flex: 1 1 auto;
  min-width: 0;
  box-sizing: border-box;
  min-height: 44px;
  resize: none;
  font: inherit;
  line-height: 1.45;
  color: var(--_text);
  background: var(--_surface-raised);
  border: 1px solid var(--_border);
  /* A pill on one line, a rounded box once it grows. */
  border-radius: 22px;
  padding: 10px 16px;
  field-sizing: content;
  max-height: 8lh;
}
textarea::placeholder {
  color: var(--_text-muted);
}
.counter {
  align-self: center;
  font-size: 0.8em;
  color: var(--_text-muted);
}
.counter.over {
  color: var(--_danger);
}
button {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  padding: 0;
  font: inherit;
  cursor: pointer;
  color: var(--_accent-text);
  background: var(--_accent);
  border: 0;
  border-radius: 50%;
}
@media (prefers-reduced-motion: no-preference) {
  button {
    transition: transform 160ms var(--_ease-out);
  }
  button:active:not(:disabled) {
    transform: scale(0.92);
  }
}
button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
textarea:focus-visible,
button:focus-visible {
  outline: var(--_focus-ring);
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
