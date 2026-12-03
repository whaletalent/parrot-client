<script setup lang="ts">
import { LIMITS } from "@parrot/protocol";
import { computed, nextTick, onUnmounted, ref, useId, watch } from "vue";
import { insertAt } from "../emoji/insert";
import type { Strings } from "../i18n";
import EmojiPicker from "./EmojiPicker.ce.vue";

const COUNTER_FROM = 450;

const props = defineProps<{
  t: Strings;
  online: boolean;
  /** Sends the text; returns true when it went out (then the field clears). */
  send: (text: string) => boolean;
  /** Shows the emoji button (the `emoji` attribute is not "off"). */
  emoji: boolean;
}>();

const text = ref("");
const inputId = useId();
const pickerId = useId();
const length = computed(() => text.value.trim().length);
const canSend = computed(() => props.online && length.value > 0);

const form = ref<HTMLFormElement | null>(null);
const input = ref<HTMLTextAreaElement | null>(null);
const emojiButton = ref<HTMLButtonElement | null>(null);
const picker = ref<{ $el: HTMLElement } | null>(null);
const pickerOpen = ref(false);
/** The room above the composer, so the picker never leaves the chat. */
const pickerMax = ref<string | undefined>();

function submit() {
  if (canSend.value && props.send(text.value)) text.value = "";
}

function onKeydown(e: KeyboardEvent) {
  // Escape while typing with the picker open closes it; focus stays here.
  if (e.key === "Escape" && pickerOpen.value) return closePicker(false);
  if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
  e.preventDefault();
  submit();
}

/** Puts the emoji at the caret (over the selection); false when it won't fit. */
function insert(char: string, byKeyboard: boolean): boolean {
  const ta = input.value;
  if (!ta) return false;
  const r = insertAt(
    text.value,
    ta.selectionStart,
    ta.selectionEnd,
    char,
    LIMITS.messageMax,
  );
  if (!r) return false;
  text.value = r.value;
  void nextTick(() => {
    // A pointer pick goes back to typing; a keyboard pick stays in the grid.
    if (!byKeyboard) ta.focus();
    ta.setSelectionRange(r.caret, r.caret);
  });
  return true;
}

function fit() {
  const chat = form.value?.parentElement?.getBoundingClientRect();
  const top = form.value?.getBoundingClientRect().top;
  if (!chat?.height || top === undefined) return;
  // 6px gap above the composer, 8px from the chat's top edge.
  pickerMax.value = `${Math.max(120, Math.floor(top - chat.top - 14))}px`;
}

function closePicker(refocus: boolean) {
  pickerOpen.value = false;
  if (refocus) emojiButton.value?.focus();
}

function togglePicker() {
  if (pickerOpen.value) return closePicker(true);
  fit();
  pickerOpen.value = true;
}

const FOCUSABLE = "input, textarea, button, select, a[href], [tabindex]";

/** A press outside the picker and its button closes it. */
function onOutside(e: PointerEvent) {
  const path = e.composedPath();
  const el = picker.value?.$el;
  if ((el && path.includes(el)) || path.includes(emojiButton.value!)) return;
  // Focus comes back to the button only if it was in the picker and the
  // press lands on nothing that takes focus itself.
  const root = form.value?.getRootNode() as ShadowRoot | undefined;
  const hadFocus = !!el && el.contains(root?.activeElement ?? null);
  const focusable = path.some(
    (n) => n instanceof Element && n.matches(FOCUSABLE),
  );
  closePicker(hadFocus && !focusable);
}

watch(pickerOpen, (open) => {
  if (open) {
    document.addEventListener("pointerdown", onOutside, true);
    window.addEventListener("resize", fit);
  } else {
    document.removeEventListener("pointerdown", onOutside, true);
    window.removeEventListener("resize", fit);
  }
});
watch(
  () => props.emoji,
  (on) => !on && (pickerOpen.value = false),
);
onUnmounted(() => (pickerOpen.value = false));
</script>

<template>
  <form
    ref="form"
    part="composer"
    class="composer"
    :style="pickerMax && { '--_picker-max': pickerMax }"
    @submit.prevent="submit"
  >
    <label class="visually-hidden" :for="inputId">{{ t.inputLabel }}</label>
    <textarea
      :id="inputId"
      ref="input"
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
    <template v-if="emoji">
      <button
        ref="emojiButton"
        type="button"
        class="emoji-button"
        :aria-label="t.emoji"
        aria-haspopup="dialog"
        :aria-expanded="pickerOpen"
        :aria-controls="pickerOpen ? pickerId : undefined"
        @click="togglePicker"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0" />
          <path d="M9 9.5h.01M15 9.5h.01" stroke-width="2.6" />
        </svg>
      </button>
      <EmojiPicker
        v-if="pickerOpen"
        :id="pickerId"
        ref="picker"
        :t="t"
        :insert="insert"
        @close="closePicker(true)"
      />
    </template>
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
  position: relative;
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
.composer > button {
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
  .composer > button {
    transition: transform 160ms var(--_ease-out);
  }
  .composer > button:active:not(:disabled) {
    transform: scale(0.92);
  }
}
.composer > button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
.composer > .emoji-button {
  color: var(--_text-muted);
  background: transparent;
}
.composer > .emoji-button:hover,
.composer > .emoji-button[aria-expanded="true"] {
  color: var(--_text);
  background: var(--_surface-raised);
}
textarea:focus-visible,
.composer > button:focus-visible {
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
