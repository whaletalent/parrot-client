import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp, h, nextTick } from "vue";
import LaserFlow from "../src/components/LaserFlow.vue";
import { createLaserFlow, type LaserFlowSettings } from "../src/lib/laser-flow";

const settings = () => ({ intro: false }) as LaserFlowSettings;

/** A WebGL2 context that accepts every call (enough to start the loop). */
function fakeGl() {
  const gl: Record<string | symbol, unknown> = {
    isContextLost: () => false,
    getExtension: () => null,
    getShaderParameter: () => true,
    getProgramParameter: () => true,
  };
  return new Proxy(gl, {
    get: (target, key) => (key in target ? target[key] : () => ({})),
  });
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("LaserFlow fallback", () => {
  it("reports unavailable when there is no WebGL2", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const unavailable = vi.fn();
    const host = document.createElement("div");
    document.body.append(host);
    const app = createApp({
      render: () => h(LaserFlow, { onUnavailable: unavailable }),
    });
    app.mount(host);
    await nextTick();
    expect(unavailable).toHaveBeenCalledOnce();
    app.unmount();
  });

  it("calls onFail when the GPU drops the context, and stops", () => {
    const canvas = document.createElement("canvas");
    const container = document.createElement("div");
    container.append(canvas);
    document.body.append(container);
    vi.spyOn(canvas, "getContext").mockReturnValue(
      fakeGl() as unknown as WebGL2RenderingContext,
    );
    const onFail = vi.fn();
    const flow = createLaserFlow(container, canvas, settings, onFail);
    expect(flow).not.toBeNull();
    canvas.dispatchEvent(new Event("webglcontextlost"));
    expect(onFail).toHaveBeenCalledOnce();
    // Already stopped: a second loss or a dispose does not report again.
    canvas.dispatchEvent(new Event("webglcontextlost"));
    flow!.dispose();
    expect(onFail).toHaveBeenCalledOnce();
  });

  it("does not report a failure when the owner disposes it", () => {
    const canvas = document.createElement("canvas");
    const container = document.createElement("div");
    container.append(canvas);
    document.body.append(container);
    vi.spyOn(canvas, "getContext").mockReturnValue(
      fakeGl() as unknown as WebGL2RenderingContext,
    );
    const onFail = vi.fn();
    const flow = createLaserFlow(container, canvas, settings, onFail);
    flow!.dispose();
    canvas.dispatchEvent(new Event("webglcontextlost"));
    expect(onFail).not.toHaveBeenCalled();
  });
});
