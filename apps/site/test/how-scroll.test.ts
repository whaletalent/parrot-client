import { describe, expect, it } from "vitest";
import {
  SCENE,
  listOffset,
  phase,
  revealDelay,
  sceneAt,
} from "../src/lib/how-scroll";

describe("how-it-works scene", () => {
  it("rests before the pin: panel below the fold, nothing revealed", () => {
    expect(phase(-200)).toEqual({
      enter: 0,
      settle: 0,
      shown: false,
      numbered: false,
      numbersOut: 0,
      linesOut: 0,
      active: 0,
      progress: 0,
    });
  });

  it("fills the ruler from the reveal to the end of the exit", () => {
    expect(phase(SCENE.steps[0]).progress).toBe(0);
    expect(phase(SCENE.linesOut[1]).progress).toBe(1);
    const mid = phase((SCENE.steps[0] + SCENE.linesOut[1]) / 2).progress;
    expect(mid).toBeCloseTo(0.5);
  });

  it("scrubs the panel in, then the windows, both eased and clamped", () => {
    expect(phase(150).enter).toBeCloseTo(0.5);
    expect(phase(SCENE.enter[1]).enter).toBe(1);
    expect(phase(600).settle).toBeGreaterThan(0.5);
    expect(phase(5000).settle).toBe(1);
  });

  it("reveals the copy, then the numbers, then switches steps at the marks", () => {
    expect(phase(SCENE.steps[0] - 1).shown).toBe(false);
    expect(phase(SCENE.steps[0]).shown).toBe(true);
    expect(phase(SCENE.numbers - 1).numbered).toBe(false);
    expect(phase(SCENE.numbers).numbered).toBe(true);
    expect(phase(SCENE.steps[1] - 1).active).toBe(0);
    expect(phase(SCENE.steps[1]).active).toBe(1);
    expect(phase(SCENE.steps[2]).active).toBe(2);
    expect(phase(SCENE.length).active).toBe(2);
  });

  it("scrubs the exit: numbers first, then the copy on an ease-in", () => {
    const [n0, n1] = SCENE.numbersOut;
    const [l0, l1] = SCENE.linesOut;
    expect(n1).toBeLessThanOrEqual(l0);
    expect(phase(n0).numbersOut).toBe(0);
    expect(phase(n1).numbersOut).toBe(1);
    expect(phase(l0).linesOut).toBe(0);
    expect(phase((l0 + l1) / 2).linesOut).toBeLessThan(0.5);
    expect(phase(l1).linesOut).toBe(1);
    expect(l1).toBeLessThanOrEqual(SCENE.length);
  });

  it("moves the list to the active step, never past the end", () => {
    expect(listOffset(0, 800, 500)).toBe(0);
    expect(listOffset(200, 800, 500)).toBe(200);
    expect(listOffset(450, 800, 500)).toBe(300);
    expect(listOffset(200, 400, 500)).toBe(0);
  });

  it("staggers the reveal: first line now, then a beat, then steady", () => {
    expect(revealDelay(0)).toBe(0);
    expect(revealDelay(1)).toBe(352);
    expect(revealDelay(3) - revealDelay(2)).toBe(117);
  });
});

describe("sceneAt", () => {
  it("runs the scene ahead of the pin so the steps are up when it pins", () => {
    expect(phase(sceneAt(0)).shown).toBe(true);
    expect(phase(sceneAt(0)).active).toBe(0);
    expect(phase(sceneAt(0)).enter).toBe(1);
  });
  it("ends the exit before the pin lets go", () => {
    expect(phase(sceneAt(-(SCENE.length - SCENE.lead))).linesOut).toBe(1);
  });
});
