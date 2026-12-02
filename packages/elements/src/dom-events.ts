/**
 * Dispatches a Parrot event from the host element. Composed and bubbling, so
 * host pages can listen on the element, an ancestor or `document`.
 * (Vue's `emit` is not used: Vue CE events carry an array `detail`.)
 */
export function emitParrot(
  host: HTMLElement,
  name: `parrot:${string}`,
  detail: unknown,
): void {
  host.dispatchEvent(
    new CustomEvent(name, { detail, bubbles: true, composed: true }),
  );
}
