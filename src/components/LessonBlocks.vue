<script setup>
import RichText from './RichText.vue'
import KLineChart from './KLineChart.vue'
import LineChart from './LineChart.vue'

defineProps({
  blocks: { type: Array, required: true }
})
</script>

<template>
  <div class="lesson-blocks">
    <template v-for="(b, i) in blocks" :key="i">
      <h2 v-if="b.type === 'h2'" class="block-h2">{{ b.text }}</h2>
      <p v-else-if="b.type === 'p'" class="block-p"><RichText :text="b.text" /></p>
      <div v-else-if="b.type === 'list'" class="block-list">
        <div v-for="(item, j) in b.items" :key="j" class="list-item">
          <span class="list-dot"></span>
          <span><RichText :text="item" /></span>
        </div>
      </div>
      <div v-else-if="b.type === 'analogy'" class="block-analogy">
        <div class="analogy-title">💡 {{ b.title || '生活类比' }}</div>
        <p><RichText :text="b.text" /></p>
      </div>
      <div v-else-if="b.type === 'tip'" class="block-tip">
        <div class="tip-title">⚠️ {{ b.title || '新手提醒' }}</div>
        <p><RichText :text="b.text" /></p>
      </div>
      <div v-else-if="b.type === 'table'" class="block-table">
        <table>
          <thead>
            <tr><th v-for="(h, hi) in b.headers" :key="hi">{{ h }}</th></tr>
          </thead>
          <tbody>
            <tr v-for="(row, ri) in b.rows" :key="ri">
              <td v-for="(cell, ci) in row" :key="ci"><RichText :text="String(cell)" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <figure v-else-if="b.type === 'chart'" class="block-chart">
        <KLineChart v-if="b.kind === 'kline' || b.kind === 'kline-shapes'" :candles="b.data.candles" />
        <LineChart v-else-if="b.kind === 'line'" :data="b.data" />
        <figcaption v-if="b.caption" class="chart-caption"><RichText :text="b.caption" /></figcaption>
      </figure>
    </template>
  </div>
</template>
