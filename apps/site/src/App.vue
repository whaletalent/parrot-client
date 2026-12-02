<script setup lang="ts">
import Hero from "./sections/Hero.vue";
import HowItWorks from "./sections/HowItWorks.vue";
import Embed from "./sections/Embed.vue";
import ServerToken from "./sections/ServerToken.vue";
import Playground from "./sections/Playground.vue";
import Styling from "./sections/Styling.vue";
import Fragments from "./sections/Fragments.vue";
import Events from "./sections/Events.vue";
import Versions from "./sections/Versions.vue";
import InScrawl from "./sections/InScrawl.vue";
import Footer from "./sections/Footer.vue";
</script>

<template>
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <strong>Parrot</strong>
    <nav aria-label="Primary">
      <a href="#playground">Playground</a>
      <a href="#docs">Docs</a>
    </nav>
  </header>
  <main id="main">
    <Hero />
    <div id="docs">
      <HowItWorks />
      <Embed />
      <ServerToken />
    </div>
    <Playground />
    <Styling />
    <Fragments />
    <Events />
    <Versions />
    <InScrawl />
  </main>
  <Footer />
</template>
