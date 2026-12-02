import { defineCustomElement } from "vue";
import ParrotPresence from "./ParrotPresence.ce.vue";

/** The `<parrot-presence>` constructor (registered by `register()`). */
export const ParrotPresenceElement = defineCustomElement(ParrotPresence);
