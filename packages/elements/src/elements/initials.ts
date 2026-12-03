const segmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

/**
 * The first two characters of a nick, upper-cased, for an avatar. Counted in
 * graphemes, so an emoji (even a joined one such as 👩‍💻) is never cut in half.
 */
export function initials(nick: string): string {
  const text = nick.trim();
  const chars = segmenter
    ? Array.from(segmenter.segment(text), (s) => s.segment)
    : Array.from(text);
  return chars.slice(0, 2).join("").toUpperCase();
}
