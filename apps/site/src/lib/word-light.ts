const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * How far the statement has been read, 0..1: it starts when the block's top
 * reaches 85% of the viewport and ends after its height plus 35% of it.
 */
export const litProgress = (top: number, height: number, vh: number): number =>
  clamp01((vh * 0.85 - top) / (height + vh * 0.35));

/** Word `i` of `n` lights from 0.22 to 1 as the progress passes it. */
export const wordOpacity = (p: number, i: number, n: number): number =>
  0.22 + 0.78 * clamp01(p * n * 1.15 - i);
