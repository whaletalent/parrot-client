<script setup lang="ts">
import { defineAsyncComponent } from "vue";
import Nav from "./sections/Nav.vue";
import Hero from "./sections/Hero.vue";
import Footer from "./sections/Footer.vue";

const Rest = defineAsyncComponent(() => import("./sections/Rest.vue"));
</script>

<template>
  <a class="skip" href="#main">Skip to content</a>
  <Nav />
  <main id="main">
    <Hero />
    <Rest />
  </main>
  <Footer />
</template>
