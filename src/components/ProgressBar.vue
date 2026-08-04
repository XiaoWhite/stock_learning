<script setup>
defineProps({
  percent: { type: Number, required: true },
  color: { type: String, default: '#2f6fed' }
})
</script>

<template>
  <div class="progress-bar" role="progressbar" :aria-valuenow="percent" aria-valuemin="0" aria-valuemax="100">
    <div class="progress-fill" :style="{ width: percent + '%', background: color }"></div>
  </div>
</template>
