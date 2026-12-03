import { ParrotChatElement } from "./elements/parrot-chat";
import { ParrotPresenceElement } from "./elements/parrot-presence";
import { ParrotUnreadBadgeElement } from "./elements/parrot-unread-badge";

const ELEMENTS: Array<[string, CustomElementConstructor]> = [
  ["parrot-chat", ParrotChatElement],
  ["parrot-unread-badge", ParrotUnreadBadgeElement],
  ["parrot-presence", ParrotPresenceElement],
];

/** Defines every Parrot element; a name another copy already took is kept. */
export function register(): void {
  for (const [name, ctor] of ELEMENTS) {
    if (customElements.get(name)) {
      console.warn("[parrot] already registered, keeping the first copy", {
        name,
        version: __PARROT_VERSION__,
      });
      continue;
    }
    try {
      customElements.define(name, ctor);
    } catch (err) {
      // Never throw into the host page.
      console.warn("[parrot] could not register", { name, err });
    }
  }
}
