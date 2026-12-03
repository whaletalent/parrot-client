<script setup lang="ts">
// Everything below the hero, in its own chunk: the hero paints from the
// main bundle alone, and this arrives right after it.
import { onMounted } from "vue";
import HowItWorks from "./HowItWorks.vue";
import Design from "./Design.vue";
import Pieces from "./Pieces.vue";
import Statement from "./Statement.vue";
import Close from "./Close.vue";

// A deep link (#design) was resolved before these sections existed.
onMounted(() => {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id && id !== "top") document.getElementById(id)?.scrollIntoView();
});
</script>

<template>
  <HowItWorks />
  <Design />
  <Pieces />
  <Statement />
  <Close />
</template>
