<script setup>
import { computed } from 'vue'
import GlossaryTerm from './GlossaryTerm.vue'

const props = defineProps({
  text: { type: String, required: true }
})

// 解析 [[术语]] 语法为段落片段
const segments = computed(() => {
  const parts = []
  const regex = /\[\[([^\[\]]+)\]\]/g
  let last = 0
  let m
  while ((m = regex.exec(props.text)) !== null) {
    if (m.index > last) parts.push({ type: 'text', value: props.text.slice(last, m.index) })
    parts.push({ type: 'term', value: m[1] })
    last = m.index + m[0].length
  }
  if (last < props.text.length) parts.push({ type: 'text', value: props.text.slice(last) })
  return parts
})
</script>

<template>
  <span class="rich-text">
    <template v-for="(seg, i) in segments" :key="i">
      <GlossaryTerm v-if="seg.type === 'term'" :term="seg.value" />
      <template v-else>{{ seg.value }}</template>
    </template>
  </span>
</template>
