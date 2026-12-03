<script setup lang="ts">
// A drawing of the default Parrot chat, playing a scripted conversation
// (on a loop unless `loop` is false). Decorative: the real widget lives in
// #design. The hero and the How-it-works windows share it.
import { onBeforeUnmount, onMounted, ref } from "vue";
import ParrotLogo from "./ParrotLogo.vue";
import { createConversation, ME, type Line } from "../lib/conversation";

const props = withDefaults(
  defineProps<{
    room: string;
    script?: readonly Line[];
    /** Lines on screen from the start (all of them under reduced motion). */
    opening?: number;
    loop?: boolean;
    /** "connecting" shows the header before the socket is up. */
    status?: "online" | "connecting";
    /** The widget's dark default theme instead of the light one. */
    dark?: boolean;
  }>(),
  {
    script: () => [],
    opening: 2,
    loop: true,
    status: "online",
    dark: false,
  },
);
const emit = defineEmits<{ unread: [count: number] }>();

const PEOPLE: Record<string, { name: string; color: string }> = {
  AN: { name: "Ana", color: "#e4574a" },
  JO: { name: "Joao", color: "#2f4858" },
  LU: { name: "Lu", color: "#c9a91f" },
  [ME]: { name: "You", color: "#15985d" },
};
const FACES = ["AN", "JO", "LU"] as const;
/** Name colours that keep their contrast on the dark surface. */
const ON_DARK: Record<string, string> = { JO: "#8fb3c7" };
const nameColor = (who: string) =>
  (props.dark && ON_DARK[who]) || PEOPLE[who]?.color;
const MAX_ITEMS = 7;

type Item =
  | { key: number; kind: "msg"; who: string; text: string; time: string }
  | { key: number; kind: "typing" };

const items = ref<Item[]>([]);
let nextKey = 0;
const timers = new Set<ReturnType<typeof setTimeout>>();
const later = (fn: () => void, ms: number) => {
  const t = setTimeout(() => {
    timers.delete(t);
    fn();
  }, ms);
  timers.add(t);
};

function push(item: Item) {
  items.value.push(item);
  while (items.value.length > MAX_ITEMS) items.value.shift();
}

onMounted(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const talk = createConversation(props.script, {
    opening: !props.loop ? props.script.length : reduce ? 6 : props.opening,
  });
  for (const { line, time } of talk.opening.slice(0, MAX_ITEMS))
    push({ key: nextKey++, kind: "msg", who: line.who, text: line.text, time });
  if (reduce || !props.loop || props.script.length === 0) return;

  const next = () => {
    const beat = talk.next();
    const say = () => {
      push({
        key: nextKey++,
        kind: "msg",
        who: beat.line.who,
        text: beat.line.text,
        time: beat.time,
      });
      if (beat.typing) emit("unread", beat.unread);
      later(next, 1700);
    };
    if (!beat.typing) return say();
    const typing: Item = { key: nextKey++, kind: "typing" };
    push(typing);
    later(() => {
      items.value = items.value.filter((i) => i.key !== typing.key);
      say();
    }, 1100);
  };
  later(next, 1600);
});
onBeforeUnmount(() => {
  for (const t of timers) clearTimeout(t);
});
</script>

<template>
  <div class="pchat" :class="{ dark }">
    <div class="pc-h">
      <span class="room">{{ room }}</span>
      <span class="on" :class="{ wait: status === 'connecting' }">{{
        status === "connecting" ? "connecting…" : "3 online"
      }}</span>
      <span class="avs">
        <span
          v-for="f in FACES"
          :key="f"
          class="av"
          :style="{ background: PEOPLE[f]!.color }"
          >{{ f }}</span
        >
      </span>
    </div>
    <div class="pc-l">
      <slot />
      <TransitionGroup tag="div" name="m" class="pc-msgs">
        <template v-for="item in items" :key="item.key">
          <div v-if="item.kind === 'typing'" class="m typing">
            <span class="bb"><i></i><i></i><i></i></span>
          </div>
          <div v-else class="m" :class="{ me: item.who === ME }">
            <span
              class="who"
              :style="{
                color: item.who === ME ? 'inherit' : nameColor(item.who),
              }"
              >{{ PEOPLE[item.who]?.name }}<time>{{ item.time }}</time></span
            >
            <span class="bb">{{ item.text }}</span>
          </div>
        </template>
      </TransitionGroup>
    </div>
    <div class="pc-c">
      <span class="input">Say something…</span>
      <span class="send">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </div>
    <div class="pc-f"><ParrotLogo class="logo" />powered by Parrot</div>
  </div>
</template>

<style scoped>
/* Mirrors the widget's default theme (packages/elements/src/theme.css). */
.pchat {
  --a: #117f4c;
  --at: #ffffff;
  --sf: #ffffff;
  --rs: #f1f3f0;
  --tx: #18221c;
  --mu: #657269;
  --bd: #e3e7e2;
  --own: #117f4c;
  --r: 16px;
  display: flex;
  flex-direction: column;
  background: var(--sf);
  color: var(--tx);
  border-radius: calc(var(--r) + 6px);
  box-shadow:
    0 0 0 1px var(--bd),
    0 30px 60px -30px rgb(8 30 18 / 0.55);
  overflow: hidden;
  font: 15px/1.45 var(--font-sans);
  min-height: 0;
}
.pchat.dark {
  --a: #2fb574;
  --at: #0f1a13;
  --sf: #18211b;
  --rs: #243029;
  --tx: #eef1ec;
  --mu: #9aa89e;
  --bd: #2e3a32;
  --own: #2fb574;
}
.pc-h {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--bd);
}
.room {
  font-weight: 600;
}
.on {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--mu);
  font-size: 13px;
}
.on::before {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #2fb574;
  box-shadow: 0 0 0 3px rgb(47 181 116 / 0.2);
}
.on.wait::before {
  background: #c9a91f;
  box-shadow: 0 0 0 3px rgb(201 169 31 / 0.22);
  animation: blink 1s ease-in-out infinite alternate;
}
@keyframes blink {
  to {
    opacity: 0.35;
  }
}
.on::before {
  transition:
    background-color 300ms ease,
    box-shadow 300ms ease;
}
.pc-h .avs {
  margin-left: auto;
}
.pc-h .av {
  box-shadow: 0 0 0 2px var(--sf);
  width: 24px;
  height: 24px;
}
.pc-l {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px;
  overflow: hidden;
  min-height: 0;
}
.pc-msgs {
  display: contents;
}
.m {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: 82%;
}
.who {
  font-size: 12.5px;
  font-weight: 600;
  margin: 0 0 4px 4px;
}
.who time {
  font-weight: 400;
  color: var(--mu);
  margin-left: 6px;
}
.bb {
  padding: 9px 13px;
  border-radius: var(--r) var(--r) var(--r) calc(var(--r) * 0.35);
  background: var(--rs);
  overflow-wrap: anywhere;
}
.m.me {
  align-self: flex-end;
  align-items: flex-end;
}
.m.me .bb {
  background: var(--own);
  color: var(--at);
  border-radius: var(--r) var(--r) calc(var(--r) * 0.35) var(--r);
}
.m.me .who {
  margin: 0 4px 4px 0;
}
.typing .bb {
  display: flex;
  gap: 4px;
  padding: 13px 14px;
}
.typing .bb i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--mu);
  animation: ty 1.1s ease-in-out infinite;
}
.typing .bb i:nth-child(2) {
  animation-delay: 0.15s;
}
.typing .bb i:nth-child(3) {
  animation-delay: 0.3s;
}
@keyframes ty {
  0%,
  60%,
  100% {
    transform: none;
    opacity: 0.5;
  }
  30% {
    transform: translateY(-4px);
    opacity: 1;
  }
}
.m-move {
  transition: transform 420ms var(--ease-out);
}
/* A leaving item drops out of the flow at once. The typing bubble is
   swapped for the message it announced, and the oldest message falls off
   the top: left in the flow for its leave frame, either one shoves the new
   message down and then snaps away, which reads as a glitch. Out of the
   flow, the move transition settles the rest in one step. */
.m-leave-active {
  display: none;
}
.m-enter-active {
  transition:
    opacity 460ms var(--ease-out),
    transform 460ms var(--ease-out);
}
.m-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.97);
}
.pc-c {
  display: flex;
  gap: 8px;
  padding: 12px;
  border-top: 1px solid var(--bd);
}
.input {
  flex: 1;
  display: flex;
  align-items: center;
  height: 44px;
  border-radius: 999px;
  border: 1px solid var(--bd);
  background: var(--rs);
  color: var(--mu);
  padding: 0 16px;
  font-size: 16px;
}
.send {
  width: 44px;
  height: 44px;
  flex: none;
  border-radius: 50%;
  background: var(--a);
  color: var(--at);
  display: grid;
  place-items: center;
}
.pc-f {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 0 10px;
  font-size: 11.5px;
  color: var(--mu);
}
.logo {
  width: 11px;
  height: 13px;
}
</style>
