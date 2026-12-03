<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import type { ViewMessage } from "../runtime/runtime";

const props = defineProps<{
  messages: ViewMessage[];
  youId: string | null;
  lang: string;
  label: string;
}>();

const list = ref<HTMLElement | null>(null);

// Follow new messages only when the reader is already at the bottom.
// The watcher runs before the DOM update, so it measures the old content.
watch(
  () => props.messages.length,
  async () => {
    const el = list.value;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
    await nextTick();
    if (atBottom) el.scrollTop = el.scrollHeight;
  },
);

const time = (ts: number) =>
  new Intl.DateTimeFormat(props.lang, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(ts);
</script>

<template>
  <div
    ref="list"
    class="messages"
    part="messages"
    role="log"
    aria-live="polite"
    :aria-label="label"
  >
    <slot v-if="messages.length === 0" name="empty" />
    <!-- Only messages that arrive after the list renders animate in. -->
    <TransitionGroup v-else tag="ol" name="enter">
      <li
        v-for="m in messages"
        :key="m.clientId ?? m.id"
        :part="m.user.id === youId ? 'message message-own' : 'message'"
        :class="{
          own: m.user.id === youId,
          pending: m.pending,
          failed: m.failed,
        }"
      >
        <span class="meta">
          <span
            part="author"
            class="author"
            :style="m.user.id === youId ? undefined : { color: m.user.color }"
          >
            {{ m.user.nick }}
          </span>
          <time part="time" :datetime="new Date(m.ts).toISOString()">
            {{ time(m.ts) }}
          </time>
        </span>
        <span part="text" class="text">{{ m.text }}</span>
      </li>
    </TransitionGroup>
  </div>
</template>

<style>
.messages {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 16px;
}
@media (prefers-reduced-motion: no-preference) {
  .messages {
    scroll-behavior: smooth;
  }
}
ol {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--_gap);
}
li {
  max-width: 82%;
  align-self: flex-start;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
li.own {
  align-self: flex-end;
  align-items: flex-end;
}
li.pending {
  opacity: 0.6;
}
.meta {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin: 0 4px 4px;
  font-size: 0.83em;
}
.author {
  font-weight: 600;
}
time {
  color: var(--_text-muted);
}
.text {
  padding: 9px 13px;
  color: var(--_text);
  background: var(--_other-bubble);
  border-radius: var(--_radius) var(--_radius) var(--_radius)
    calc(var(--_radius) * 0.35);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.own .text {
  color: var(--_accent-text);
  background: var(--_own-bubble);
  border-radius: var(--_radius) var(--_radius) calc(var(--_radius) * 0.35)
    var(--_radius);
}
.failed .text {
  outline: 1px solid var(--_danger);
  outline-offset: 1px;
}
@media (prefers-reduced-motion: no-preference) {
  .enter-enter-active {
    transition:
      opacity 460ms var(--_ease-out),
      transform 460ms var(--_ease-out);
  }
  .enter-enter-from {
    opacity: 0;
    transform: translateY(10px) scale(0.97);
  }
}
</style>
