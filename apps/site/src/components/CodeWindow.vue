<script setup lang="ts">
// A small editor window around one of the highlighted snippets.
defineProps<{ html: string; label?: string }>();
</script>

<template>
  <div class="cwin">
    <div class="bar">
      <i></i><i></i><i></i><span v-if="label" class="label">{{ label }}</span>
    </div>
    <!-- eslint-disable-next-line vue/no-v-html -- built from our own escaped snippets -->
    <pre v-html="html"></pre>
  </div>
</template>

<style scoped>
.cwin {
  border-radius: 18px;
  background: var(--code-bg);
  color: var(--code-ink);
  padding: 16px 18px 20px;
  box-shadow:
    0 0 0 1px rgb(255 255 255 / 0.06),
    0 30px 60px -30px rgb(8 30 18 / 0.6);
}
.bar {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
}
.bar i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--coral);
}
.bar i:nth-child(2) {
  background: var(--yellow);
}
.bar i:nth-child(3) {
  background: var(--green);
}
.label {
  margin-left: 8px;
  font: 500 12px/1 var(--font-mono);
  color: #7e8f83;
}
pre {
  margin: 0;
  font: 500 14px/1.65 var(--font-mono);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
pre :deep(.k) {
  color: #7fd3a5;
}
pre :deep(.s) {
  color: var(--yellow);
}
pre :deep(.c) {
  color: #7e8f83;
}
pre :deep(.t) {
  color: #ff9d8f;
}
</style>
