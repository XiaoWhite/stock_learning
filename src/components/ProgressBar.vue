<script setup>
defineProps({
  percent: { type: Number, required: true },
  color: { type: String, default: 'var(--primary)' }
})
</script>

<template>
  <div class="progress-bar" role="progressbar" :aria-valuenow="percent" aria-valuemin="0" aria-valuemax="100">
    <div class="progress-fill" :style="{ width: percent + '%', background: color }"></div>
  </div>
</template>

<style lang="scss" scoped>
.progress-bar {
  height: 10px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 999px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.4s ease;
}
</style>
