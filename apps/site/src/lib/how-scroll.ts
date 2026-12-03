/**
 * The How-it-works scene, as a function of scroll. The stage is pinned for
 * `LENGTH` px; `p` is how far the page has scrolled past the pin start.
 * Thresholds follow the reference scene at 1440×900 (see .reanimate/how).
 */
export const SCENE = {
  /** The panel rises in from below the fold over this range… */
  enter: [0, 300] as const,
  /** …then the windows settle into it. */
  settle: [300, 900] as const,
  /** Steps reveal here; the step changes at the following marks. */
  steps: [870, 2170, 3020] as const,
  /** The step numbers fade in a little later. */
  numbers: 1130,
  /** On the way out, scrubbed: the numbers fade over the first range, the
   *  copy sinks back into its clips over the second. The pin lets go at
   *  `length`. The last step holds as long as the second (~850 px) before
   *  it leaves; the reference's longer tail had a fourth step to fill. */
  numbersOut: [3870, 3990] as const,
  linesOut: [4000, 4140] as const,
  length: 4200,
  /** The scene runs this far ahead of the pin: the panel and the windows
   *  arrive while the stage scrolls in under the section heading, and the
   *  steps are already up when it pins. The pin is `length - lead` long. */
  lead: 1400,
};

/** Scene position for a stage whose top is `top` px below the viewport top. */
export const sceneAt = (top: number): number => SCENE.lead - top;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const range = (p: number, [a, b]: readonly [number, number]) =>
  clamp01((p - a) / (b - a));
const smoothstep = (t: number) => t * t * (3 - 2 * t);

export interface Phase {
  /** 0..1, eased: the panel's rise into place. */
  enter: number;
  /** 0..1, eased: the windows settling inside the panel. */
  settle: number;
  /** The steps' copy has been revealed. */
  shown: boolean;
  /** The step numbers have been revealed. */
  numbered: boolean;
  /** 0..1, scrubbed: how far the numbers have faded out. */
  numbersOut: number;
  /** 0..1, scrubbed, ease-in: how far the copy has sunk out. */
  linesOut: number;
  /** The active step, 0-based. */
  active: number;
  /** 0..1, scrubbed: how far through the steps the reader has scrolled,
   *  from the reveal to the end of the exit. Drives the ruler's fill. */
  progress: number;
}

export function phase(p: number): Phase {
  const [a, b] = SCENE.enter;
  const [c, d] = SCENE.settle;
  const [, s2, s3] = SCENE.steps;
  return {
    enter: smoothstep(range(p, [a, b])),
    settle: easeOutCubic(range(p, [c, d])),
    shown: p >= SCENE.steps[0],
    numbered: p >= SCENE.numbers,
    numbersOut: range(p, SCENE.numbersOut),
    linesOut: range(p, SCENE.linesOut) ** 1.6,
    active: p < s2 ? 0 : p < s3 ? 1 : 2,
    progress: range(p, [SCENE.steps[0], SCENE.linesOut[1]]),
  };
}

/**
 * How far the list moves up so the active step sits at the top of the view,
 * without scrolling past the end of the list.
 */
export function listOffset(
  stepTop: number,
  listHeight: number,
  viewHeight: number,
): number {
  return Math.max(0, Math.min(stepTop, listHeight - viewHeight));
}

/** Reveal order: the first line now, then a beat, then ~117 ms apart. */
export const revealDelay = (n: number): number => (n === 0 ? 0 : 235 + 117 * n);
