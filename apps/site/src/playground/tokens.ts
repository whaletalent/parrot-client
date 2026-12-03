import { CONTRACT } from "@parrot/elements/contract";

export type TokenName = (typeof CONTRACT.tokens)[number];
export type TokenValues = Partial<Record<TokenName, string>>;

export const TOKEN_NAMES: readonly TokenName[] = CONTRACT.tokens;

const COLOR_TOKENS: ReadonlySet<TokenName> = new Set<TokenName>([
  "--parrot-text",
  "--parrot-text-muted",
  "--parrot-surface",
  "--parrot-surface-raised",
  "--parrot-border",
  "--parrot-accent",
  "--parrot-accent-text",
  "--parrot-own-bubble",
  "--parrot-other-bubble",
  "--parrot-focus-ring",
  "--parrot-danger",
]);

/** Colour tokens get a colour input, the rest a text input. */
export const isColorToken = (name: TokenName): boolean =>
  COLOR_TOKENS.has(name);

/** Sets every token in `values` on `el` and clears all the others. */
export function applyValues(el: HTMLElement, values: TokenValues): void {
  for (const name of TOKEN_NAMES) {
    const v = values[name];
    if (v) el.style.setProperty(name, v);
    else el.style.removeProperty(name);
  }
}

/** Returns `values` without `name`, so Copy CSS omits it again. */
export function resetToken(values: TokenValues, name: TokenName): TokenValues {
  const { [name]: _removed, ...rest } = values;
  void _removed;
  return rest;
}

/** Free-text values must not be able to break out of the CSS rule. */
export const sanitizeValue = (v: string): string => v.replace(/[;{}]/g, "");
