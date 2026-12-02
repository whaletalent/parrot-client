import { defineCustomElement } from "vue";
import ParrotChat from "./ParrotChat.ce.vue";

/**
 * The `<parrot-chat>` constructor. Not registered on import: `register()`
 * (with its double-load guard) defines it under its tag name.
 */
export const ParrotChatElement = defineCustomElement(ParrotChat);
