/**
 * Puts `insert` in place of the selection `start..end` of `value`. Returns
 * the new value and the caret after the insertion, or null when the message
 * would pass `max` characters (counted like the composer counter: trimmed,
 * UTF-16 units), so a pick never pushes a message over the limit.
 */
export function insertAt(
  value: string,
  start: number,
  end: number,
  insert: string,
  max: number,
): { value: string; caret: number } | null {
  const from = Math.max(0, Math.min(start, end, value.length));
  const to = Math.min(value.length, Math.max(start, end));
  const next = value.slice(0, from) + insert + value.slice(to);
  if (next.trim().length > max) return null;
  return { value: next, caret: from + insert.length };
}
