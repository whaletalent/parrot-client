import { sanitizeValue, type TokenValues } from "./tokens";

export type ColorScheme = "light" | "dark";

/**
 * The CSS a host would paste: only tokens that have a value, then the
 * colour scheme when one is given (the widget's light-dark() defaults follow
 * the inherited `color-scheme`).
 */
export function toCss(values: TokenValues, colorScheme?: ColorScheme): string {
  const lines = Object.entries(values)
    .map(([k, v]) => [k, sanitizeValue(v ?? "").trim()] as const)
    .filter(([, v]) => v)
    .map(([k, v]) => `  ${k}: ${v};`);
  if (colorScheme) lines.push(`  color-scheme: ${colorScheme};`);
  if (!lines.length) return "";
  return `parrot-chat, parrot-unread-badge, parrot-presence {\n${lines.join("\n")}\n}`;
}

export async function copyCss(
  values: TokenValues,
  colorScheme?: ColorScheme,
): Promise<void> {
  await navigator.clipboard.writeText(toCss(values, colorScheme));
}
