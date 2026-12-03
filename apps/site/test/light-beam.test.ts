import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp, h, nextTick } from "vue";
import LightBeam from "../src/components/LightBeam.vue";
import {
  createLightBeam,
  DEFAULTS,
  INTRO_TIME,
  landingX,
  normalize,
  parseHex,
  timeline,
  type LightBeamSettings,
} from "../src/lib/light-beam";

const settings = (): LightBeamSettings => ({
  ...DEFAULTS,
  surface: null,
  intro: false,
});

/** A WebGL context that accepts every call; `overrides` replace some. */
function fakeGl(overrides: Record<string, unknown> = {}) {
  const gl: Record<string | symbol, unknown> = {
    isContextLost: () => false,
    getExtension: () => null,
    getProgramParameter: () => true,
    ...overrides,
  };
  return new Proxy(gl, {
    get: (target, key) => (key in target ? target[key] : () => ({})),
  });
}

function mountCanvas(gl: unknown) {
  const canvas = document.createElement("canvas");
  const host = document.createElement("div");
  host.append(canvas);
  document.body.append(host);
  vi.spyOn(canvas, "getContext").mockReturnValue(
    gl as unknown as WebGLRenderingContext,
  );
  return { canvas, host };
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("light beam maths", () => {
  it("parses short and long hex colours, and rejects the rest", () => {
    expect(parseHex("#15985d")).toEqual([0x15 / 255, 0x98 / 255, 0x5d / 255]);
    expect(parseHex("#fff")).toEqual([1, 1, 1]);
    expect(parseHex("rgb(1,2,3)")).toBeNull();
    expect(parseHex("#12345")).toBeNull();
  });

  it("clamps settings into the ranges the shader is tuned for", () => {
    const s = normalize({
      ...settings(),
      beamPosition: 3,
      intensity: -1,
      spread: 0,
      fog: Number.NaN,
      dpr: 9,
    });
    expect(s.beamPosition).toBe(1);
    expect(s.intensity).toBe(0);
    expect(s.spread).toBe(0.1);
    expect(s.fog).toBe(0);
    expect(s.dpr).toBe(2);
  });

  it("drops the shaft first, then blooms, then settles", () => {
    const start = timeline(0);
    expect(start).toMatchObject({ drop: 0, bloom: 0, reach: 0 });
    const falling = timeline(0.4);
    expect(falling.drop).toBeGreaterThan(0);
    expect(falling.drop).toBeLessThan(1);
    expect(falling.bloom).toBe(0);
    const landed = timeline(1);
    expect(landed.drop).toBe(1);
    expect(landed.bloom).toBeGreaterThan(0);
    expect(landed.flash).toBeGreaterThan(0);
    expect(timeline(INTRO_TIME)).toEqual({
      drop: 1,
      bloom: 1,
      flash: 0,
      reach: 1,
    });
  });

  it("lands on the target clear of its corners, or reports a miss", () => {
    const box = { left: 100, top: 50, right: 500, bottom: 400, radius: 20 };
    expect(landingX(0.5, 600, box)).toBe(300);
    expect(landingX(110 / 600, 600, box)).toBe(130);
    expect(landingX(0.1, 600, box)).toBeNull();
  });
});

describe("light beam fallback", () => {
  it("reports unavailable when there is no WebGL", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const unavailable = vi.fn();
    const host = document.createElement("div");
    document.body.append(host);
    const app = createApp({
      render: () => h(LightBeam, { onUnavailable: unavailable }),
    });
    app.mount(host);
    await nextTick();
    expect(unavailable).toHaveBeenCalledOnce();
    app.unmount();
  });

  it("returns null when the program does not link", () => {
    const { canvas, host } = mountCanvas(
      fakeGl({ getProgramParameter: () => false }),
    );
    const onFail = vi.fn();
    expect(createLightBeam(host, canvas, settings, onFail)).toBeNull();
    expect(onFail).not.toHaveBeenCalled();
  });

  it("calls onFail once when the GPU drops the context, and stops", () => {
    const { canvas, host } = mountCanvas(fakeGl());
    const onFail = vi.fn();
    const beam = createLightBeam(host, canvas, settings, onFail);
    expect(beam).not.toBeNull();
    canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    expect(onFail).toHaveBeenCalledOnce();
    // Already stopped: a second loss or a dispose does not report again.
    canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    beam!.dispose();
    expect(onFail).toHaveBeenCalledOnce();
  });

  it("does not report a failure when the owner disposes it", () => {
    const loseContext = vi.fn();
    const { canvas, host } = mountCanvas(
      fakeGl({
        getExtension: (name: string) =>
          name === "WEBGL_lose_context" ? { loseContext } : null,
      }),
    );
    const onFail = vi.fn();
    const beam = createLightBeam(host, canvas, settings, onFail);
    beam!.dispose();
    canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    expect(onFail).not.toHaveBeenCalled();
    expect(loseContext).toHaveBeenCalledOnce();
  });
});
