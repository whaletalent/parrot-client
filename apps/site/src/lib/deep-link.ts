/**
 * The element id a URL hash points at, or null: none, the top of the page,
 * or a hash that is not valid percent-encoding (decodeURIComponent throws).
 */
export function hashTarget(hash: string): string | null {
  let id: string;
  try {
    id = decodeURIComponent(hash.replace(/^#/, ""));
  } catch {
    return null;
  }
  return id && id !== "top" ? id : null;
}

/**
 * Scrolls to the hash's target once the layout above it is final. Call it
 * after the sections above have laid out; it waits one more frame so their
 * size changes are in, and jumps (no smooth scroll toward a stale offset).
 */
export function scrollToHash(hash: string): void {
  const id = hashTarget(hash);
  if (!id) return;
  requestAnimationFrame(() =>
    document.getElementById(id)?.scrollIntoView({ behavior: "instant" }),
  );
}
