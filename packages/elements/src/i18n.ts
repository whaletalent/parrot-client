import { decodeClaimsUnverified, LIMITS } from "@parrot/protocol";
import type { CategoryId, Emoji } from "./emoji/data";

export type Lang = "en" | "pt-BR";

export type Strings = {
  placeholder: string;
  inputLabel: string;
  send: string;
  connecting: string;
  offline: string;
  unavailable: string;
  needsToken: string;
  empty: string;
  poweredBy: string;
  rateLimited: string;
  tooLong: string;
  log: string;
  presence: string;
  online: (n: number) => string;
  unreadLabel: (n: number) => string;
  /** The emoji button and the picker's dialog label. */
  emoji: string;
  emojiSearch: string;
  emojiRecent: string;
  emojiCategories: Record<CategoryId, string>;
  /** An emoji's accessible name: its first keyword in this language. */
  emojiName: (e: Emoji) => string;
  /** Announced as the search filters; 0 is "no results". */
  emojiResults: (n: number) => string;
};

export const STRINGS: Record<Lang, Strings> = {
  en: {
    placeholder: "Write a message…",
    inputLabel: "Message",
    send: "Send",
    connecting: "Connecting…",
    offline: "Offline, reconnecting…",
    unavailable: "Chat unavailable right now.",
    needsToken: "Chat paused, reconnecting…",
    empty: "No messages yet. Say hi!",
    poweredBy: "powered by Parrot",
    rateLimited: "You're sending too fast. Wait a moment.",
    tooLong: `Message too long (max ${LIMITS.messageMax} characters).`,
    log: "Chat messages",
    presence: "People online",
    online: (n) => `${n} online`,
    unreadLabel: (n) => `${n} unread messages`,
    emoji: "Emoji",
    emojiSearch: "Search emoji",
    emojiRecent: "Recent",
    emojiCategories: {
      smileys: "Smileys",
      people: "People",
      animals: "Animals and nature",
      food: "Food and drink",
      activities: "Activities",
      objects: "Objects",
      symbols: "Symbols",
    },
    emojiName: (e) => e.keywords.en[0]!,
    emojiResults: (n) =>
      n === 0 ? "No emoji found" : n === 1 ? "1 emoji" : `${n} emoji`,
  },
  "pt-BR": {
    placeholder: "Escreva uma mensagem…",
    inputLabel: "Mensagem",
    send: "Enviar",
    connecting: "Conectando…",
    offline: "Sem conexão, reconectando…",
    unavailable: "Chat indisponível no momento.",
    needsToken: "Chat pausado, reconectando…",
    empty: "Nenhuma mensagem ainda. Diga oi!",
    poweredBy: "powered by Parrot",
    rateLimited: "Você está enviando rápido demais. Aguarde um pouco.",
    tooLong: `Mensagem longa demais (máx. ${LIMITS.messageMax} caracteres).`,
    log: "Mensagens do chat",
    presence: "Pessoas online",
    online: (n) => `${n} online`,
    unreadLabel: (n) => `${n} mensagens não lidas`,
    emoji: "Emoji",
    emojiSearch: "Buscar emoji",
    emojiRecent: "Recentes",
    emojiCategories: {
      smileys: "Carinhas",
      people: "Pessoas",
      animals: "Animais e natureza",
      food: "Comida e bebida",
      activities: "Atividades",
      objects: "Objetos",
      symbols: "Símbolos",
    },
    emojiName: (e) => e.keywords["pt-BR"][0]!,
    emojiResults: (n) =>
      n === 0 ? "Nenhum emoji encontrado" : n === 1 ? "1 emoji" : `${n} emojis`,
  },
};

const asLang = (v: string | null | undefined): Lang | null =>
  v === "en" || v === "pt-BR" ? v : null;

/** The attribute, then the token's `lang` claim, then `<html lang>`, then English. */
export function resolveLang(
  attr: string | null | undefined,
  token: string | null | undefined,
  documentLang: string | null | undefined,
): Lang {
  return (
    asLang(attr) ??
    (token ? asLang(decodeClaimsUnverified(token)?.lang) : null) ??
    (documentLang?.toLowerCase().startsWith("pt") ? "pt-BR" : "en")
  );
}
