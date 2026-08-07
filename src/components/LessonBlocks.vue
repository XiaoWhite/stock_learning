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

<style lang="scss" scoped>
.block-h2 { font-size: 21px; margin: 30px 0 10px; padding-top: 6px; }
.block-p { margin: 12px 0; font-size: 16px; }
.block-list { margin: 12px 0; display: grid; gap: 8px; }
.list-item { display: flex; gap: 10px; font-size: 16px; }
.list-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--primary); margin-top: 11px; flex-shrink: 0; }

.block-analogy {
  background: var(--analogy-bg);
  border: 1px solid var(--analogy-border);
  border-radius: 12px;
  padding: 14px 18px;
  margin: 16px 0;
}
.analogy-title { font-weight: 700; color: var(--analogy-title); margin-bottom: 4px; }
.block-analogy p { margin: 0; font-size: 15px; }

.block-tip {
  background: var(--tip-bg);
  border: 1px solid var(--tip-border);
  border-radius: 12px;
  padding: 14px 18px;
  margin: 16px 0;
}
.tip-title { font-weight: 700; color: var(--tip-title); margin-bottom: 4px; }
.block-tip p { margin: 0; font-size: 15px; }

.block-table { margin: 16px 0; overflow-x: auto; }
.block-table table { width: 100%; border-collapse: collapse; font-size: 14px; background: var(--card); }
.block-table th { background: var(--table-th-bg); text-align: left; padding: 10px 14px; font-weight: 600; }
.block-table td { border-bottom: 1px solid var(--border); padding: 10px 14px; }
.block-table tr:last-child td { border-bottom: none; }
.block-table tr:hover td { background: var(--table-hover-bg); }

.block-chart { margin: 20px 0; }
.block-chart svg { width: 100%; height: auto; background: var(--chart-card-bg); border: 1px solid var(--border); border-radius: 12px; }
.chart-caption { text-align: center; font-size: 13px; color: var(--text-2); margin-top: 8px; }
</style>
