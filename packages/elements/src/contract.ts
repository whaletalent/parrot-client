/**
 * The public surface of v1, as data. Frozen: v1 may add to it, never remove
 * or rename (a snapshot test guards it). Source: spec section 5.7.
 */
export const CONTRACT = {
  elements: {
    "parrot-chat": {
      attributes: ["token", "open", "lang", "server", "emoji"],
      parts: [
        "header",
        "messages",
        "message",
        "message-own",
        "author",
        "text",
        "time",
        "composer",
        "input",
        "send-button",
        "banner",
        "empty",
        "powered-by",
      ],
      slots: ["header", "empty", "send-icon"],
    },
    "parrot-unread-badge": {
      attributes: ["max", "token", "server"],
      parts: ["badge"],
      slots: [],
    },
    "parrot-presence": {
      attributes: ["layout", "token", "server"],
      parts: ["presence-item"],
      slots: [],
    },
  },
  events: [
    "parrot:ready",
    "parrot:message",
    "parrot:unread",
    "parrot:presence",
    "parrot:status",
    "parrot:error",
    "parrot:token-expiring",
  ],
  statuses: [
    "idle",
    "connecting",
    "online",
    "offline",
    "unavailable",
    "needs-token",
  ],
  tokens: [
    "--parrot-font",
    "--parrot-font-size",
    "--parrot-text",
    "--parrot-text-muted",
    "--parrot-surface",
    "--parrot-surface-raised",
    "--parrot-border",
    "--parrot-accent",
    "--parrot-accent-text",
    "--parrot-own-bubble",
    "--parrot-other-bubble",
    "--parrot-radius",
    "--parrot-gap",
    "--parrot-shadow",
    "--parrot-focus-ring",
    "--parrot-danger",
  ],
} as const;
