import { sanitizeValue, type TokenValues } from "./tokens";

/** The CSS a host would paste: only tokens that have a value. */
export function toCss(values: TokenValues): string {
  const lines = Object.entries(values)
    .map(([k, v]) => [k, sanitizeValue(v ?? "").trim()] as const)
    .filter(([, v]) => v)
    .map(([k, v]) => `  ${k}: ${v};`);
  if (!lines.length) return "";
  return `parrot-chat, parrot-unread-badge, parrot-presence {\n${lines.join("\n")}\n}`;
}

export async function copyCss(values: TokenValues): Promise<void> {
  await navigator.clipboard.writeText(toCss(values));
}
