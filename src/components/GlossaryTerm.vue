<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { getGlossaryTerm } from '../data/glossary.js'

const props = defineProps({
  term: { type: String, required: true }
})

const info = getGlossaryTerm(props.term)
const open = ref(false)
const toggle = () => {
  if (info) open.value = !open.value
}
const close = () => {
  open.value = false
}

onMounted(() => document.addEventListener('click', close))
onBeforeUnmount(() => document.removeEventListener('click', close))
</script>

<template>
  <span class="term-wrap">
    <span
      :class="['term-chip', { unknown: !info }]"
      :title="info ? info.term : term"
      @click.stop="toggle"
    >
      {{ term }}
    </span>
    <span v-if="info && open" class="term-popover" @click.stop>
      <strong>{{ info.term }}</strong>
      <p>{{ info.short }}</p>
      <p v-if="info.analogy" class="term-analogy">💡 {{ info.analogy }}</p>
      <div v-if="info.related && info.related.length" class="term-related">
        <span v-for="r in info.related" :key="r" class="related-chip">{{ r }}</span>
      </div>
    </span>
  </span>
</template>
