<script setup lang="ts">
// Everything below the hero, in its own chunk: the hero paints from the
// main bundle alone, and this arrives right after it.
import { scrollToHash } from "../lib/deep-link";
import HowItWorks from "./HowItWorks.vue";
import Design from "./Design.vue";
import Pieces from "./Pieces.vue";
import Statement from "./Statement.vue";
import Close from "./Close.vue";

// A deep link (#design) was resolved before these sections existed. How it
// works switches to its pinned layout (thousands of pixels taller) a frame
// after mounting, so the jump waits for it.
const onHowReady = () => scrollToHash(location.hash);
</script>

<template>
  <HowItWorks @ready="onHowReady" />
  <Design />
  <Pieces />
  <Statement />
  <Close />
</template>
