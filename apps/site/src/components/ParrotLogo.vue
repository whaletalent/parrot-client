<script setup lang="ts">
// The one copy of the logo on the site (also the favicon, from index.html).
import raw from "../assets/parrot-logo.svg?raw";

const inner = raw.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
</script>

<template>
  <!-- eslint-disable vue/no-v-html -- our own static asset -->
  <svg
    viewBox="0 0 74 84"
    fill="none"
    aria-hidden="true"
    focusable="false"
    v-html="inner"
  ></svg>
</template>
