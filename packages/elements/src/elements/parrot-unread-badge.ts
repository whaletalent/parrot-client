import { defineCustomElement } from "vue";
import ParrotUnreadBadge from "./ParrotUnreadBadge.ce.vue";

/** The `<parrot-unread-badge>` constructor (registered by `register()`). */
export const ParrotUnreadBadgeElement = defineCustomElement(ParrotUnreadBadge);
