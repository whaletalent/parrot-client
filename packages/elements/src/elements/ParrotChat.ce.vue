<script setup lang="ts">
import type { ErrorCode } from "@parrot/protocol";
import { computed, onMounted, onUnmounted, ref, useHost, watch } from "vue";
import { CHAT_ONLY_FORWARDED, emitParrot, FORWARDED } from "../dom-events";
import { decodeClaimsUnverified } from "@parrot/protocol";
import { resolveLang, STRINGS } from "../i18n";
import { getRuntime, snapshot } from "../runtime/runtime";
import MessageComposer from "./MessageComposer.ce.vue";
import MessageList from "./MessageList.ce.vue";
import { initials } from "./initials";
import { LOGO } from "./logo";

const props = defineProps<{
  token?: string;
  // Boolean first: "" and "open" cast to true; any other value stays a string.
  open?: boolean | string;
  server?: string;
  /** "off" hides the emoji picker; anything else (or nothing) shows it. */
  emoji?: string;
}>();

const host = useHost()!;
const rt = getRuntime();
const state = rt.state;
const id = Symbol("parrot-chat");

/** A send-side problem shown in the banner until the next successful send. */
const notice = ref<"rate_limited" | "too_long" | null>(null);

// Subscribe before `setToken` below: it can emit synchronously.
const offs = [...FORWARDED, ...CHAT_ONLY_FORWARDED].map((event) =>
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

/** The room named in this element's own token (none when it attaches without one). */
const room = computed(() =>
  props.token ? (decodeClaimsUnverified(props.token)?.room ?? null) : null,
);
const online = computed(() => state.status === "online");
const emoji = computed(() => props.emoji !== "off");
/** At most three faces in the header; the count says the rest. */
const faces = computed(() => state.users.slice(0, 3));

function send(text: string): boolean {
  const result = rt.send(text);
  if (result.ok) notice.value = null;
  else if (result.code === "too_long") notice.value = "too_long";
  return result.ok;
}
</script>

<template>
  <section class="chat" :lang="lang">
    <header part="header">
      <slot name="header">
        <div class="head">
          <span v-if="room" class="room">{{ room }}</span>
          <span v-if="online" class="status">
            {{ t.online(state.users.length) }}
          </span>
          <span v-if="online && faces.length" class="faces" aria-hidden="true">
            <span
              v-for="u in faces"
              :key="u.id"
              class="face"
              :style="{ background: u.color }"
              >{{ initials(u.nick) }}</span
            >
          </span>
        </div>
      </slot>
    </header>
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
    <MessageComposer :t="t" :online="online" :send="send" :emoji="emoji">
      <template #send-icon>
        <slot name="send-icon">
          <svg
            class="send-icon"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </slot>
      </template>
    </MessageComposer>
    <small part="powered-by" class="powered-by">
      <svg class="logo" :viewBox="LOGO.viewBox" aria-hidden="true">
        <ellipse v-bind="LOGO.head" fill="#2f4858" />
        <path :d="LOGO.body" fill="#15985d" />
        <path :d="LOGO.wing" fill="#f7e382" />
      </svg>
      {{ t.poweredBy }}
    </small>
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
  line-height: 1.45;
  color: var(--_text);
  background: var(--_surface);
  border-radius: calc(var(--_radius) + 6px);
  box-shadow:
    0 0 0 1px var(--_border),
    var(--_shadow);
  overflow: hidden;
}
[part="header"] {
  border-bottom: 1px solid var(--_border);
}
.head {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 24px;
  padding: 14px 16px;
}
.room {
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.87em;
  color: var(--_text-muted);
  white-space: nowrap;
}
.status::before {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--_online);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--_online) 20%, transparent);
}
.faces {
  display: flex;
  margin-inline-start: auto;
}
.face {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 0 0 2px var(--_surface);
}
.face + .face {
  margin-inline-start: -7px;
}
.banner {
  margin: 0;
  padding: calc(var(--_gap) / 2) 16px;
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
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 0 10px;
  font-size: 0.77em;
  color: var(--_text-muted);
}
.logo {
  width: 11px;
  height: 13px;
  flex: none;
}
</style>
