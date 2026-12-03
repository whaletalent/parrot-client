<script setup lang="ts">
// LaserFlow from React Bits (https://reactbits.dev), ported to Vue. The
// engine lives in lib/laser-flow.ts; see its header for credit and licence.
// Decorative: the canvas is aria-hidden and ignores the pointer. The
// original's cursor effects (lens, image reveal) are left out.
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  createLaserFlow,
  normalize,
  type LaserFlowHandle,
} from "../lib/laser-flow";

const props = withDefaults(
  defineProps<{
    /** Element the beam lands on; its top edge carries the light. */
    surface?: HTMLElement | null;
    beamPosition?: number;
    surfaceLevel?: number;
    color?: string;
    intensity?: number;
    beamWidth?: number;
    flare?: number;
    spread?: number;
    spill?: number;
    fog?: number;
    dust?: number;
    streaks?: number;
    dots?: number;
    pulse?: number;
    speed?: number;
    seed?: number;
    intro?: boolean;
    theme?: "dark" | "light";
    paused?: boolean;
    dpr?: number;
    fps?: number;
  }>(),
  {
    surface: null,
    beamPosition: 0.6,
    surfaceLevel: 1,
    color: "#3847ff",
    intensity: 1.8,
    beamWidth: 1.5,
    flare: 1.5,
    spread: 1.5,
    spill: 1,
    fog: 0.2,
    dust: 1.6,
    streaks: 1.5,
    dots: 1,
    pulse: 1.5,
    speed: 1.5,
    seed: 3,
    intro: true,
    theme: "dark",
    paused: false,
    dpr: undefined,
    fps: 0,
  },
);

/** The effect cannot run (no WebGL2, a failed shader, a lost context). */
const emit = defineEmits<{ unavailable: [] }>();

const container = ref<HTMLElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
let flow: LaserFlowHandle | null = null;

onMounted(() => {
  if (!container.value || !canvas.value) return;
  flow = createLaserFlow(
    container.value,
    canvas.value,
    () => normalize({ ...props }),
    () => {
      flow = null;
      emit("unavailable");
    },
  );
  if (!flow) emit("unavailable");
});
watch(
  () => ({ ...props }),
  () => flow?.wake(),
);
onBeforeUnmount(() => {
  flow?.dispose();
  flow = null;
});
</script>

<template>
  <div ref="container" class="laser-flow">
    <canvas ref="canvas" aria-hidden="true"></canvas>
  </div>
</template>

<style scoped>
.laser-flow {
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
