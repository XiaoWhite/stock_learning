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

<style lang="scss" scoped>
.term-wrap { position: relative; display: inline; }
.term-chip {
  color: var(--primary);
  border-bottom: 1.5px dashed var(--primary);
  cursor: help;
  font-weight: 600;
  padding: 0 1px;
}
.term-chip.unknown { color: inherit; border-bottom: none; cursor: default; }
.term-popover {
  position: absolute;
  z-index: 60;
  left: 0;
  bottom: calc(100% + 10px);
  width: 280px;
  max-width: 80vw;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: var(--shadow-popover);
  padding: 12px 14px;
  text-align: left;
  font-size: 13px;
  line-height: 1.6;
}
.term-popover::after {
  content: '';
  position: absolute;
  left: 18px;
  bottom: -6px;
  width: 10px;
  height: 10px;
  background: var(--card);
  border-right: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  transform: rotate(45deg);
}
.term-popover strong { color: var(--primary); }
.term-popover p { margin: 4px 0; }
.term-analogy { color: var(--text-2); }
.term-related { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
</style>
