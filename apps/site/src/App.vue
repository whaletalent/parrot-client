<script setup lang="ts">
import Nav from "./sections/Nav.vue";
import Hero from "./sections/Hero.vue";
import HowItWorks from "./sections/HowItWorks.vue";
import Design from "./sections/Design.vue";
import Pieces from "./sections/Pieces.vue";
import Statement from "./sections/Statement.vue";
import Close from "./sections/Close.vue";
import Footer from "./sections/Footer.vue";
</script>

<template>
  <a class="skip" href="#main">Skip to content</a>
  <Nav />
  <main id="main">
    <Hero />
    <HowItWorks />
    <Design />
    <Pieces />
    <Statement />
    <Close />
  </main>
  <Footer />
</template>
