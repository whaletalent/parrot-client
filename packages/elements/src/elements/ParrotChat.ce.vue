<script setup lang="ts">
import type { ErrorCode } from "@parrot/protocol";
import { computed, onMounted, onUnmounted, ref, useHost, watch } from "vue";
import { emitParrot } from "../dom-events";
import { resolveLang, STRINGS } from "../i18n";
import { getRuntime, snapshot, type RuntimeEvent } from "../runtime/runtime";
import MessageComposer from "./MessageComposer.ce.vue";
import MessageList from "./MessageList.ce.vue";

const props = defineProps<{
  token?: string;
  // Boolean first: "" and "open" cast to true; any other value stays a string.
  open?: boolean | string;
  server?: string;
}>();

const host = useHost()!;
const rt = getRuntime();
const state = rt.state;
const id = Symbol("parrot-chat");

/** A send-side problem shown in the banner until the next successful send. */
const notice = ref<"rate_limited" | "too_long" | null>(null);

const FORWARDED: RuntimeEvent[] = [
  "ready",
  "message",
  "unread",
  "presence",
  "status",
  "error",
  "token-expiring",
];
// Subscribe before `setToken` below: it can emit synchronously.
const offs = FORWARDED.map((event) =>
  rt.on(event, (detail) => emitParrot(host, `parrot:${event}`, detail)),
);
offs.push(
  rt.on("error", (detail) => {
    const code = (detail as { code: ErrorCode | null }).code;
    if (code === "rate_limited" || code === "too_long") notice.value = code;
  }),
);

watch(
  () => [props.token, props.server] as const,
  ([token, server], old) => {
    // Without a token this element attaches to whatever connection exists;
    // removing a token it set ends that connection.
    if (token) rt.setToken(token, server || undefined);
    else if (old?.[0]) rt.setToken(null);
  },
  { immediate: true },
);

watch(
  () => props.open,
  // Present and not "false" means open: "", "true" and "open" all open it.
  (open) =>
    rt.setOpen(id, open !== undefined && open !== false && open !== "false"),
  { immediate: true },
);

// `ready` is per element: one mounted after the connection came online gets
// its own, after a microtask so the host can attach listeners first.
let mounted = false;
onMounted(() => {
  mounted = true;
  if (state.status !== "online") return;
  queueMicrotask(() => {
    if (mounted && state.status === "online")
      emitParrot(
        host,
        "parrot:ready",
        snapshot({ you: state.you, users: state.users }),
      );
  });
});

onUnmounted(() => {
  mounted = false;
  rt.setOpen(id, false);
  langObserver.disconnect();
  for (const off of offs) off();
});

// `lang` is a native HTMLElement property, so it is observed as a plain
// attribute rather than declared as a Vue prop (which would shadow it).
const langAttr = ref(host.getAttribute("lang"));
const langObserver = new MutationObserver(() => {
  langAttr.value = host.getAttribute("lang");
});
langObserver.observe(host, { attributes: true, attributeFilter: ["lang"] });

const lang = computed(() =>
  resolveLang(langAttr.value, props.token, document.documentElement.lang),
);
const t = computed(() => STRINGS[lang.value]);

const banner = computed(() => {
  switch (state.status) {
    case "connecting":
      return t.value.connecting;
    case "offline":
      return t.value.offline;
    case "unavailable":
      return t.value.unavailable;
    case "needs-token":
      return t.value.needsToken;
  }
  if (notice.value === "rate_limited") return t.value.rateLimited;
  if (notice.value === "too_long") return t.value.tooLong;
  return null;
});

function send(text: string): boolean {
  const result = rt.send(text);
  if (result.ok) notice.value = null;
  else if (result.code === "too_long") notice.value = "too_long";
  return result.ok;
}
</script>

<template>
  <section class="chat" :lang="lang">
    <header part="header"><slot name="header" /></header>
    <p v-if="banner" part="banner" class="banner" role="status">
      {{ banner }}
    </p>
    <MessageList
      :messages="state.messages"
      :you-id="state.you?.id ?? null"
      :lang="lang"
      :label="t.log"
    >
      <template #empty>
        <div part="empty" class="empty">
          <slot name="empty">{{ t.empty }}</slot>
        </div>
      </template>
    </MessageList>
    <MessageComposer :t="t" :online="state.status === 'online'" :send="send">
      <template #send-icon>
        <slot name="send-icon">{{ t.send }}</slot>
      </template>
    </MessageComposer>
    <small part="powered-by" class="powered-by">{{ t.poweredBy }}</small>
  </section>
</template>

<style src="../theme.css"></style>

<style>
.chat {
  display: flex;
  flex-direction: column;
  height: 100%;
  box-sizing: border-box;
  font-family: var(--_font);
  font-size: var(--_font-size);
  color: var(--_text);
  background: var(--_surface);
  border: 1px solid var(--_border);
  border-radius: var(--_radius);
  box-shadow: var(--_shadow);
  overflow: hidden;
}
.banner {
  margin: 0;
  padding: calc(var(--_gap) / 2) var(--_gap);
  font-size: 0.85em;
  color: var(--_text-muted);
  background: var(--_surface-raised);
  border-bottom: 1px solid var(--_border);
}
.empty {
  padding: var(--_gap);
  text-align: center;
  color: var(--_text-muted);
}
.powered-by {
  padding: 0 var(--_gap) calc(var(--_gap) / 2);
  font-size: 0.7em;
  text-align: end;
  color: var(--_text-muted);
}
</style>
