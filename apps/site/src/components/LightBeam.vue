<script setup lang="ts">
// A shaft of light that lands on `surface` (engine in lib/light-beam.ts).
// Decorative only: the canvas is aria-hidden and ignores the pointer.
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  createLightBeam,
  DEFAULTS,
  normalize,
  type LightBeamHandle,
} from "../lib/light-beam";

const props = withDefaults(
  defineProps<{
    /** Element the light lands on; its top edge and sides carry the glow. */
    surface?: HTMLElement | null;
    beamPosition?: number;
    color?: string;
    intensity?: number;
    flare?: number;
    spread?: number;
    spill?: number;
    fog?: number;
    dust?: number;
    speed?: number;
    intro?: boolean;
    paused?: boolean;
    dpr?: number;
    fps?: number;
  }>(),
  { surface: null, ...DEFAULTS, dpr: undefined, fps: 0 },
);

/** The effect cannot run (no WebGL, a broken shader, a lost context). */
const emit = defineEmits<{ unavailable: [] }>();

const host = ref<HTMLElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
let beam: LightBeamHandle | null = null;

onMounted(() => {
  if (!host.value || !canvas.value) return;
  beam = createLightBeam(
    host.value,
    canvas.value,
    () => normalize({ ...props }),
    () => {
      beam = null;
      emit("unavailable");
    },
  );
  if (!beam) emit("unavailable");
});
watch(
  () => ({ ...props }),
  () => beam?.wake(),
);
onBeforeUnmount(() => {
  beam?.dispose();
  beam = null;
});
</script>

<template>
  <div ref="host" class="light-beam">
    <canvas ref="canvas" aria-hidden="true"></canvas>
  </div>
</template>

<style scoped>
.light-beam {
  position: relative;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
</style>
