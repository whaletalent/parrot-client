import { createRouter, createWebHashHistory } from "vue-router";
import Home from "./views/Home.vue";
import Chat from "./views/Chat.vue";

// Hash history, as before: links like /#/chat/nick/blue keep working and the
// server only needs to serve index.html.
export default createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", name: "home", component: Home },
    { path: "/chat/:nick/:color", name: "chat", component: Chat },
  ],
});
