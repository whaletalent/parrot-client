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
    <ol v-else>
      <li
        v-for="m in messages"
        :key="m.id"
        :part="m.user.id === youId ? 'message message-own' : 'message'"
        :class="{
          own: m.user.id === youId,
          pending: m.pending,
          failed: m.failed,
        }"
      >
        <span class="meta">
          <span
            class="avatar"
            aria-hidden="true"
            :style="{ background: m.user.color }"
          />
          <span part="author" class="author" :style="{ color: m.user.color }">
            {{ m.user.nick }}
          </span>
          <time part="time" :datetime="new Date(m.ts).toISOString()">
            {{ time(m.ts) }}
          </time>
        </span>
        <span part="text" class="text">{{ m.text }}</span>
      </li>
    </ol>
  </div>
</template>

<style>
.messages {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: var(--parrot-gap);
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
  gap: var(--parrot-gap);
}
li {
  max-width: 85%;
  align-self: flex-start;
  display: flex;
  flex-direction: column;
  gap: calc(var(--parrot-gap) / 2);
  padding: calc(var(--parrot-gap) * 0.75) var(--parrot-gap);
  border-radius: var(--parrot-radius);
  background: var(--parrot-other-bubble);
}
li.own {
  align-self: flex-end;
  background: var(--parrot-own-bubble);
}
li.pending {
  opacity: 0.6;
}
li.failed {
  outline: 1px solid var(--parrot-danger);
}
.meta {
  display: flex;
  align-items: center;
  gap: calc(var(--parrot-gap) / 2);
  font-size: 0.85em;
  color: var(--parrot-text-muted);
}
.avatar {
  width: 0.5em;
  height: 0.5em;
  border-radius: 50%;
  flex: none;
}
.author {
  font-weight: 600;
}
.text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
