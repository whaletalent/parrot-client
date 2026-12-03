/**
 * LightBeam: a shaft of light that falls from the top of its container, hits
 * the top edge of a target element, flares there and runs along the edge and
 * down its sides, inside a slow drifting haze.
 *
 * One full-canvas WebGL1 pass. Every term is analytic: a Gaussian core and a
 * Cauchy halo for the shaft, two ellipses for the impact, a rounded-box
 * distance field for the lit rim, and two octaves of value noise for the
 * haze, plus one hashed cell per pixel for floating motes. It is meant to be
 * drawn at a fraction of the device resolution and capped in frame rate.
 *
 * The pure helpers (settings, colour, timeline, landing point) are exported
 * for tests; `createLightBeam` owns the GPU side.
 */

export interface LightBeamSettings {
  /** Element the shaft lands on; null lands it on the container's floor. */
  surface: HTMLElement | null;
  /** Where the shaft falls, as a fraction of the container's width. */
  beamPosition: number;
  /** Hex colour of the light (#rgb or #rrggbb). */
  color: string;
  /** Overall brightness. */
  intensity: number;
  /** Size and heat of the impact. */
  flare: number;
  /** How far the light runs along the top edge. */
  spread: number;
  /** How far it pours down the sides, and how wide the rim glow is. */
  spill: number;
  /** Density of the haze. */
  fog: number;
  /** Amount of floating motes. */
  dust: number;
  /** Animation speed. */
  speed: number;
  /** Play the drop-and-impact entrance. */
  intro: boolean;
  paused: boolean;
  /** Internal resolution, in canvas pixels per CSS pixel. */
  dpr?: number;
  /** Frame cap; 0 or unset draws on every animation frame. */
  fps?: number;
}

export const DEFAULTS: Omit<LightBeamSettings, "surface"> = {
  beamPosition: 0.5,
  color: "#15985d",
  intensity: 1,
  flare: 1,
  spread: 1,
  spill: 1,
  fog: 0.5,
  dust: 1,
  speed: 1,
  intro: true,
  paused: false,
};

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));

/** Brings every number into the range the shader is tuned for. */
export function normalize(s: LightBeamSettings): LightBeamSettings {
  return {
    ...s,
    beamPosition: clamp(s.beamPosition, 0, 1),
    intensity: clamp(s.intensity, 0, 5),
    flare: clamp(s.flare, 0, 4),
    spread: clamp(s.spread, 0.1, 4),
    spill: clamp(s.spill, 0.1, 4),
    fog: clamp(s.fog, 0, 3),
    dust: clamp(s.dust, 0, 3),
    speed: clamp(s.speed, 0, 5),
    dpr: s.dpr === undefined ? undefined : clamp(s.dpr, 0.1, 2),
    fps: s.fps === undefined ? undefined : clamp(s.fps, 0, 240),
  };
}

export type Rgb = [number, number, number];

/** "#15985d" or "#1a5" to linear-ish 0..1 channels; null if it is not hex. */
export function parseHex(value: string): Rgb | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!m) return null;
  let hex = m[1]!;
  if (hex.length === 3) hex = [...hex].map((c) => c + c).join("");
  const n = parseInt(hex, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** Seconds the shaft takes to reach the edge, and the whole entrance. */
export const DROP_TIME = 0.8;
export const INTRO_TIME = 3.2;

export interface Moment {
  /** How far the shaft's head has travelled, 0..1. */
  drop: number;
  /** The impact glow, 0..1. */
  bloom: number;
  /** The brief flash at the moment of impact, 0..1-ish. */
  flash: number;
  /** How far the light has run along the edge, 0..1. */
  reach: number;
}

/** The entrance at `t` seconds: the shaft falls, lands, then spreads. */
export function timeline(t: number): Moment {
  if (t >= INTRO_TIME) return { drop: 1, bloom: 1, flash: 0, reach: 1 };
  const fall = clamp(t / DROP_TIME, 0, 1);
  const after = t - DROP_TIME;
  if (after <= 0) return { drop: fall * fall, bloom: 0, flash: 0, reach: 0 };
  return {
    drop: 1,
    bloom: 1 - Math.exp(-3.2 * after),
    flash: 2.4 * Math.exp(-after / 0.28) * (1 - Math.exp(-after / 0.03)),
    reach: 1 - Math.exp(-2.1 * after),
  };
}

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
  radius: number;
}

/**
 * Where the shaft lands, in container pixels: at `fraction` of the width,
 * kept clear of the target's rounded corners. Null when it would miss the
 * target, so the caller lands it on the floor instead.
 */
export function landingX(
  fraction: number,
  width: number,
  box: Box,
): number | null {
  const x = fraction * width;
  if (x < box.left || x > box.right) return null;
  const inset = Math.min(box.radius + 10, (box.right - box.left) / 2);
  return clamp(x, box.left + inset, box.right - inset);
}

export interface LightBeamHandle {
  /** Redraw now and resume the loop (after a settings change). */
  wake(): void;
  dispose(): void;
}

const VERTEX = `
attribute vec2 aCorner;
void main() { gl_Position = vec4(aCorner, 0.0, 1.0); }
`;

// All lengths are in CSS pixels, scaled by uUnit (1 at a ~600px wide box).
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec3 uView;     // css width, css height, canvas px per css px
uniform float uUnit;
uniform float uClock;
uniform vec2 uShaft;    // x, y of the shaft's head
uniform vec4 uBox;      // left, top, right, bottom
uniform float uCorner;
uniform vec4 uLook;     // intensity, flare, spread, spill
uniform vec2 uAir;      // fog, dust
uniform vec3 uEntrance; // bloom, flash, reach
uniform vec3 uTint;

float grain(vec2 c) {
  vec3 q = fract(c.xyx * vec3(0.1213, 0.1471, 0.1337));
  q += dot(q, q.yzx + 31.7);
  return fract((q.x + q.y) * q.z);
}

float lattice(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = grain(i);
  float b = grain(i + vec2(1.0, 0.0));
  float c = grain(i + vec2(0.0, 1.0));
  float d = grain(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float haze(vec2 p) {
  float v = 0.62 * lattice(p);
  p = mat2(1.7, 1.1, -1.1, 1.7) * p + vec2(4.1, 9.7);
  return v + 0.38 * lattice(p);
}

// Signed distance to the rounded target box (negative inside).
float boxField(vec2 p) {
  vec2 mid = 0.5 * (uBox.xy + uBox.zw);
  vec2 ext = 0.5 * (uBox.zw - uBox.xy) - uCorner;
  vec2 d = abs(p - mid) - ext;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - uCorner;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uView.y * uView.z - gl_FragCoord.y) / uView.z;
  float u = uUnit;
  float t = uClock;
  float top = uBox.y;
  float bloom = uEntrance.x;
  float flash = uEntrance.y;
  float reach = uEntrance.z;
  float flare = uLook.y;

  float dx = p.x - uShaft.x;
  float ax = abs(dx);

  // The shaft: drawn down to its head, brighter as it nears the edge.
  float head = min(uShaft.y, top);
  float shown = 1.0 - smoothstep(head - 10.0 * u, head + 2.0 * u, p.y);
  float near = clamp(p.y / max(top, 1.0), 0.0, 1.0);
  float gain = 0.3 + 0.7 * near * near;
  float ripple = lattice(vec2(dx / (18.0 * u), p.y / (70.0 * u) - t * 1.6));
  float coreW = 1.5 * u;
  float core = exp(-dx * dx / (coreW * coreW));
  float haloW = 15.0 * u;
  float halo = haloW * haloW / (dx * dx + haloW * haloW);
  float sheath = exp(-ax / (80.0 * u));
  // The shaft widens into a glowing cone as it nears the edge.
  float coneW = mix(14.0, 120.0, near * near * near) * u;
  float cone = exp(-dx * dx / (coneW * coneW)) * near * near;
  float shaft = shown * gain * (1.1 * core + 0.55 * halo * (0.75 + 0.5 * ripple) + 0.18 * sheath)
    + shown * cone * (1.1 + 0.6 * ripple) * (0.4 + 0.6 * bloom);
  float shaftHot = shown * gain * core;

  // The impact, centred on the landing point.
  vec2 q = vec2(dx, p.y - top);
  float aboveEdge = 1.0 - smoothstep(-2.0 * u, 6.0 * u, q.y);
  vec2 hs = q / (vec2(34.0, 9.0) * u * (0.4 + 0.6 * flare));
  float spot = exp(-dot(hs, hs));
  vec2 ws = q / (vec2(230.0 * uLook.z, 60.0) * u * (0.5 + 0.5 * flare));
  float wide = 1.0 / pow(1.0 + dot(ws, ws), 1.4);
  vec2 fs = q / (vec2(140.0, 70.0) * u);
  float burst = flash / (1.0 + dot(fs, fs));
  vec2 ds = q / (vec2(300.0 * uLook.z, 190.0) * u * (0.5 + 0.5 * flare));
  float dome = exp(-sqrt(dot(ds, ds)) * 1.7);
  // Past the target's ends the splash dies off: the light belongs to the edge.
  float span = smoothstep(uBox.x - 70.0 * u, uBox.x + 30.0 * u, p.x)
    * (1.0 - smoothstep(uBox.z - 30.0 * u, uBox.z + 70.0 * u, p.x));
  wide *= span;
  dome *= 0.35 + 0.65 * span;
  float impact = bloom * flare * (2.4 * spot + 1.5 * wide + 1.2 * dome) * aboveEdge + burst;

  // The lit rim: light runs from the landing point along the top edge,
  // then down the sides, fading with the path it has travelled.
  float d = boxField(p);
  float run = abs(clamp(p.x, uBox.x, uBox.z) - uShaft.x);
  float fall = max(p.y - top, 0.0);
  float spreadLen = 380.0 * u * uLook.z * max(reach, 0.001);
  float spillLen = 300.0 * u * uLook.w * max(reach, 0.001);
  float travelled = exp(-run / spreadLen - fall / spillLen);
  float outside = max(d, 0.0);
  float line = exp(-outside / (1.6 * u));
  float rimGlow = exp(-outside / (38.0 * u * uLook.w));
  float pool = exp(-outside / (70.0 * u * uLook.w));
  // Streaks that slide down the sides, like light pouring over a lip.
  float streak = lattice(vec2(p.x / (7.0 * u), p.y / (110.0 * u) - t * 0.9));
  float curtain = smoothstep(-20.0 * u, 30.0 * u, p.y - top);
  curtain *= 1.0 - smoothstep(uBox.w - 40.0 * u, uBox.w + 140.0 * u, p.y);
  pool *= 1.0 + curtain * (0.9 * streak - 0.4);
  float rim = bloom * travelled * (1.2 * line + 1.2 * rimGlow + 0.9 * pool);

  // Haze: slow smoke, thickest around the shaft and over the impact.
  vec2 drift = vec2(0.11 * t, 0.06 * t);
  float smoke = haze(p / (170.0 * u) + drift);
  smoke *= haze(p / (75.0 * u) - drift * 1.7 + 3.3);
  float column = exp(-ax / (130.0 * u)) * (0.35 + 0.65 * near);
  vec2 cs = q / (vec2(330.0, 200.0) * u);
  float cloud = exp(-dot(cs, cs)) * (0.4 + 0.8 * bloom);
  float body = column + 1.3 * cloud + 0.5 * rimGlow * travelled * bloom;
  float fog = uAir.x * body * (0.15 + 1.9 * smoke * smoke);

  // Motes: one hashed point per drifting cell, twinkling.
  float cell = 22.0 * u;
  vec2 m = p / cell + vec2(0.0, -0.35 * t);
  vec2 id = floor(m);
  float pick = grain(id + 17.0);
  vec2 at = 0.2 + 0.6 * vec2(grain(id + 3.0), grain(id + 8.0));
  float dm = length(fract(m) - at) * cell;
  float twinkle = 0.5 + 0.5 * sin(t * 2.3 + pick * 40.0);
  float mote = step(0.86, pick) * exp(-dm * dm / (1.3 * u * u)) * twinkle;
  float dust = uAir.y * mote * (column + cloud) * 0.9;

  float glow = uLook.x * (shaft + impact + rim + fog + dust);
  float heat = uLook.x * (0.8 * shaftHot + 0.5 * cone * shown + bloom * flare * (1.8 * spot + 1.0 * wide + 0.7 * dome) * aboveEdge
    + 1.4 * bloom * travelled * line + 0.4 * burst);
  vec3 light = uTint * glow * 2.4 + vec3(0.78, 1.0, 0.9) * (1.3 * heat + 0.12 * glow * glow);
  light = 1.0 - exp(-light);
  float alpha = max(light.r, max(light.g, light.b));
  gl_FragColor = vec4(light, alpha);
}
`;

const MAX_SIDE = 1024;

function shader(gl: WebGLRenderingContext, type: number, source: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, source);
  gl.compileShader(s);
  return s;
}

/**
 * Starts the effect on `canvas`, sized to `host`. `read` returns the current
 * settings and is read on every frame. Returns null when WebGL is missing or
 * the program cannot be built right away. `onFail` is called, at most once,
 * if the effect dies later on its own (a link failure found after parallel
 * compilation, or a lost context); the canvas is then blank, so the caller
 * should bring its fallback back. It is never called after `dispose()`.
 */
export function createLightBeam(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  read: () => LightBeamSettings,
  onFail: () => void = () => {},
): LightBeamHandle | null {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  // With this extension the driver links off the main thread; we poll.
  const offThread = gl.getExtension("KHR_parallel_shader_compile");
  const vs = shader(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = shader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  const quad = gl.createBuffer();
  if (!vs || !fs || !program || !quad) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  const names = [
    "uView",
    "uUnit",
    "uClock",
    "uShaft",
    "uBox",
    "uCorner",
    "uLook",
    "uAir",
    "uEntrance",
    "uTint",
  ] as const;
  const loc = {} as Record<(typeof names)[number], WebGLUniformLocation | null>;

  const reduce =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  let linked = false;
  let running = true;
  let frame = 0;
  let lastAt = 0;
  let onScreen = true;
  let clock = 0;
  let age = read().intro && !reduce ? 0 : INTRO_TIME;
  let size = { w: 1, h: 1 };
  let tint: Rgb = parseHex(DEFAULTS.color)!;
  let tintKey = "";
  let watched: HTMLElement | null = null;

  const pending = () =>
    offThread !== null &&
    !gl.getProgramParameter(program, offThread.COMPLETION_STATUS_KHR);

  /** Finishes setup once linked; false if the program is unusable. */
  const finishLink = () => {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    for (const n of names) loc[n] = gl.getUniformLocation(program, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    // One triangle that covers the whole viewport.
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const corner = gl.getAttribLocation(program, "aCorner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    linked = true;
    return true;
  };

  const target = (s: LightBeamSettings): Box | null => {
    const el = s.surface;
    if (el !== watched) {
      if (watched) sizes.unobserve(watched);
      if (el) sizes.observe(el);
      watched = el;
    }
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width <= 0) return null;
    const origin = host.getBoundingClientRect();
    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    return {
      left: r.left - origin.left,
      top: r.top - origin.top,
      right: r.right - origin.left,
      bottom: r.bottom - origin.top,
      radius: Math.min(radius, r.width / 2, r.height / 2),
    };
  };

  const draw = () => {
    if (!linked || !running) return;
    const s = read();
    if (s.color !== tintKey) {
      tintKey = s.color;
      tint = parseHex(s.color) ?? parseHex(DEFAULTS.color)!;
    }
    const { w, h } = size;
    let box = target(s);
    let x = box ? landingX(s.beamPosition, w, box) : null;
    if (box === null || x === null) {
      // No target (or the shaft misses it): land on a floor below the view.
      x = s.beamPosition * w;
      box = {
        left: -4 * w,
        top: h * 1.02,
        right: 5 * w,
        bottom: 4 * h,
        radius: 0,
      };
    }
    const moment = timeline(age);
    const startY = -0.1 * h;
    const headY = startY + (box.top + 24 - startY) * moment.drop;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniform3f(loc.uView, w, h, canvas.height / h);
    gl.uniform1f(
      loc.uUnit,
      Math.max(0.4, Math.min(1.6, (box.right - box.left) / 600)),
    );
    gl.uniform1f(loc.uClock, clock);
    gl.uniform2f(loc.uShaft, x, headY);
    gl.uniform4f(loc.uBox, box.left, box.top, box.right, box.bottom);
    gl.uniform1f(loc.uCorner, box.radius);
    gl.uniform4f(loc.uLook, s.intensity, s.flare, s.spread, s.spill);
    gl.uniform2f(loc.uAir, s.fog, s.dust);
    gl.uniform3f(loc.uEntrance, moment.bloom, moment.flash, moment.reach);
    gl.uniform3f(loc.uTint, tint[0], tint[1], tint[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const fit = () => {
    const s = read();
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    let ratio = s.dpr ?? Math.min(window.devicePixelRatio || 1, 1);
    ratio = Math.min(ratio, MAX_SIDE / Math.max(w, h));
    const cw = Math.max(1, Math.round(w * ratio));
    const ch = Math.max(1, Math.round(h * ratio));
    if (canvas.width !== cw) canvas.width = cw;
    if (canvas.height !== ch) canvas.height = ch;
    size = { w, h };
    draw();
  };

  const tick = (now: number) => {
    frame = 0;
    if (!running || !onScreen || document.hidden) return;
    if (!linked) {
      if (pending()) {
        frame = requestAnimationFrame(tick);
        return;
      }
      if (!finishLink()) {
        fail();
        return;
      }
      fit();
    }
    const s = read();
    const gap = s.fps ? 1000 / s.fps : 0;
    if (lastAt && now - lastAt < gap - 3) {
      frame = requestAnimationFrame(tick);
      return;
    }
    const dt = lastAt ? Math.min((now - lastAt) / 1000, 0.1) : 1 / 30;
    lastAt = now;
    const animate = !s.paused && !reduce;
    if (animate) clock += dt * s.speed;
    const entering = age < INTRO_TIME;
    if (entering) age = Math.min(INTRO_TIME, age + dt);
    draw();
    if (animate || entering) frame = requestAnimationFrame(tick);
    else lastAt = 0;
  };

  const resume = () => {
    if (running && !frame && onScreen && !document.hidden)
      frame = requestAnimationFrame(tick);
  };

  const sizes = new ResizeObserver(fit);
  sizes.observe(host);
  const sight = new IntersectionObserver((entries) => {
    onScreen = entries.some((e) => e.isIntersecting);
    lastAt = 0;
    resume();
  });
  sight.observe(host);
  const onVisibility = () => {
    lastAt = 0;
    resume();
  };
  document.addEventListener("visibilitychange", onVisibility);
  const onLost = (event: Event) => {
    event.preventDefault();
    fail();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  /** Stops everything and frees the GPU objects; safe to call twice. */
  const stop = () => {
    if (!running) return false;
    running = false;
    cancelAnimationFrame(frame);
    frame = 0;
    sizes.disconnect();
    sight.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onLost);
    if (!gl.isContextLost()) {
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    }
    return true;
  };
  function fail() {
    if (stop()) onFail();
  }

  // Without the extension the link is already done: check it now, so a
  // broken program is reported as "unavailable" rather than a late failure.
  if (!offThread) {
    if (!finishLink()) {
      stop();
      return null;
    }
  }
  fit();
  resume();

  return {
    wake() {
      if (!frame) draw();
      resume();
    },
    dispose() {
      if (!stop()) return;
      // Hand the context back now rather than waiting for GC.
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
