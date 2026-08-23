<script setup>
import { computed } from 'vue'
import GlossaryTerm from './GlossaryTerm.vue'

const props = defineProps({
  text: { type: String, required: true }
})

// 解析 [[术语]] 与 **加粗** 语法为段落片段。
// 外层按术语切分，纯文本片段内再解析粗体（两者不支持互相嵌套）。
const segments = computed(() => {
  const parts = []
  const pushText = (value) => {
    const boldRe = /\*\*([^*]+)\*\*/g
    let l = 0
    let b
    while ((b = boldRe.exec(value)) !== null) {
      if (b.index > l) parts.push({ type: 'text', value: value.slice(l, b.index) })
      parts.push({ type: 'strong', value: b[1] })
      l = b.index + b[0].length
    }
    if (l < value.length) parts.push({ type: 'text', value: value.slice(l) })
  }
  const regex = /\[\[([^\[\]]+)\]\]/g
  let last = 0
  let m
  while ((m = regex.exec(props.text)) !== null) {
    if (m.index > last) pushText(props.text.slice(last, m.index))
    parts.push({ type: 'term', value: m[1] })
    last = m.index + m[0].length
  }
  if (last < props.text.length) pushText(props.text.slice(last))
  return parts
})
</script>

<template>
  <span class="rich-text">
    <template v-for="(seg, i) in segments" :key="i">
      <GlossaryTerm v-if="seg.type === 'term'" :term="seg.value" />
      <strong v-else-if="seg.type === 'strong'">{{ seg.value }}</strong>
      <template v-else>{{ seg.value }}</template>
    </template>
  </span>
</template>
