<template>
  <v-app>
    <!-- connection state sits on top; the chat stays mounted during drops -->
    <v-alert
      v-if="!connected"
      class="alert status ma-4"
      :color="serverStatus.color"
      :icon="false"
    >
      <v-icon v-if="serverStatus.icon" class="loop">{{
        serverStatus.icon
      }}</v-icon>
      {{ serverStatus.msg }}
    </v-alert>

    <template v-if="everConnected">
      <v-navigation-drawer v-model="drawer">
        <v-list>
          <v-list-item>
            <v-list-item-title class="text-h6">Users Online</v-list-item-title>
          </v-list-item>
          <v-alert
            v-if="!fetchOk"
            class="alert ma-2"
            :color="usersStatus.color"
            density="compact"
          >
            <v-icon v-if="usersStatus.icon" class="loop">{{
              usersStatus.icon
            }}</v-icon>
            {{ usersStatus.msg }}
          </v-alert>
          <v-alert
            v-for="u of users"
            :key="u.id"
            class="ma-2"
            :color="u.color"
            density="compact"
            >{{ u.nick }}</v-alert
          >
        </v-list>
      </v-navigation-drawer>

      <v-app-bar :color="userColor">
        <v-app-bar-nav-icon @click.stop="drawer = !drawer" />
        <v-app-bar-title>Parrot</v-app-bar-title>
        <v-tooltip text="Made With Vuetify" location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon
              href="https://vuetifyjs.com/"
              target="_blank"
              aria-label="Made With Vuetify"
            >
              <i class="fab fa-vuejs" aria-hidden="true" />
            </v-btn>
          </template>
        </v-tooltip>
        <v-tooltip text="View code on Github" location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon
              href="https://github.com/whaletalent/parrot-client"
              target="_blank"
              aria-label="View code on Github"
            >
              <i class="fab fa-github-alt" aria-hidden="true" />
            </v-btn>
          </template>
        </v-tooltip>
        <v-avatar class="mr-2">
          <img class="logo" src="@/assets/parrotIco.svg" alt="ParrotLogo" />
        </v-avatar>
      </v-app-bar>

      <v-main>
        <v-container fluid class="messageContainer">
          <v-alert
            v-for="(msg, index) in messages"
            :key="index"
            class="mb-2"
            :color="msg.color"
            style="overflow-wrap: break-word"
          >
            <b>{{ msg.user }}</b>
            {{ msg.message }}
          </v-alert>
          <p ref="scroll" />
        </v-container>
      </v-main>

      <v-footer app color="#303030">
        <v-row justify="center">
          <v-col cols="10">
            <v-text-field
              v-model="message"
              :rules="rules"
              :maxlength="MAX_MESSAGE"
              :disabled="!connected"
              :color="userColor"
              append-icon="send"
              variant="filled"
              clear-icon="cancel"
              clearable
              label="Enter your message here"
              @keyup.enter="sendMessage"
              @click:append="sendMessage"
              @click:clear="message = ''"
            />
          </v-col>
        </v-row>
      </v-footer>
    </template>
  </v-app>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { onBeforeRouteLeave, useRoute } from "vue-router";
import { io } from "socket.io-client";

// Same origin by default (server.js serves the app and the socket; in dev the
// Vite proxy forwards /socket.io). VITE_SERVER_URL points elsewhere if needed.
const serverUrl = (import.meta.env.VITE_SERVER_URL ?? "").replace(/\/+$/, "");
const MAX_MESSAGE = 225;
const CONNECT_TIMEOUT_MS = 5000;
const socket = io(serverUrl || undefined);

const route = useRoute();
const user = route.params.nick;
const userColor = route.params.color;

const drawer = ref(null);
const connected = ref(socket.connected);
const everConnected = ref(socket.connected);
const serverStatus = ref({
  msg: "Connecting to Parrot server...",
  color: "blue",
  icon: "loop",
});
const usersStatus = ref({
  msg: "Getting online users",
  color: "blue",
  icon: "loop",
});
const users = ref([]);
const fetchOk = ref(false);
const message = ref("");
const messages = ref([]);
const scroll = ref(null);
const rules = [
  (v) => (v ?? "").length <= MAX_MESSAGE || `Max ${MAX_MESSAGE} characters`,
];

function sendMessage(e) {
  e?.preventDefault?.();
  // while disconnected the field is disabled: a queued message would reach the
  // server before this user re-enters the room and be dropped
  if (!socket.connected) return;
  if (message.value && message.value.length <= MAX_MESSAGE) {
    socket.emit("SEND_MESSAGE", {
      color: userColor,
      user,
      message: message.value,
    });
  }
  message.value = "";
}

// Only the newest request may update the list: responses can arrive out of order.
let usersRequest = 0;
async function getUsersOnline() {
  const id = ++usersRequest;
  try {
    const res = await fetch(`${serverUrl}/online`);
    if (!res.ok) throw new Error(`GET /online ${res.status}`);
    const list = await res.json();
    if (id !== usersRequest) return;
    users.value = list;
    fetchOk.value = true;
  } catch (err) {
    if (id !== usersRequest) return;
    console.log(err);
    fetchOk.value = false;
    usersStatus.value = {
      msg: "Error getting online users. Try again later",
      color: "red",
      icon: "",
    };
  }
}

// "Connecting…" turns into an error if no connection arrives in time; the
// timer starts again on every drop.
let failTimer;
function waitForConnection() {
  clearTimeout(failTimer);
  serverStatus.value = {
    msg: "Connecting to Parrot server...",
    color: "blue",
    icon: "loop",
  };
  failTimer = setTimeout(() => {
    if (!socket.connected) {
      serverStatus.value = {
        msg: "Parrot Server error. Try again later",
        color: "red",
        icon: "",
      };
    }
  }, CONNECT_TIMEOUT_MS);
}
waitForConnection();

socket.on("connect", () => {
  clearTimeout(failTimer);
  connected.value = true;
  everConnected.value = true;
  socket.emit("CREATED", { nick: user, color: userColor });
});
socket.on("disconnect", () => {
  connected.value = false;
  waitForConnection();
});
socket.on("CREATED", getUsersOnline);
socket.on("USER_LEFT", getUsersOnline);

onMounted(() => {
  socket.on("MESSAGE", async (data) => {
    messages.value.push(data);
    // auto scroll
    await nextTick();
    scroll.value?.scrollIntoView({ block: "end", behavior: "smooth" });
  });
});

onBeforeRouteLeave(() => {
  return window.confirm("Do you really want to leave?");
});

onBeforeUnmount(() => {
  clearTimeout(failTimer);
  socket.disconnect();
});
</script>

<style scoped>
.messageContainer {
  display: flex;
  flex-direction: column;
}
.loop {
  animation: loader 1s infinite;
}
.alert {
  vertical-align: middle;
}
.status {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 2000;
}
.logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
@keyframes loader {
  from {
    transform: rotate(0);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
