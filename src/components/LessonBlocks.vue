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
        <div class="block-icon">💡</div>
        <div class="block-content">
          <div class="block-title">{{ b.title || '生活类比' }}</div>
          <p><RichText :text="b.text" /></p>
        </div>
      </div>
      <div v-else-if="b.type === 'tip'" class="block-tip">
        <div class="block-icon">💡</div>
        <div class="block-content">
          <div class="block-title">{{ b.title || '投资小贴士' }}</div>
          <p><RichText :text="b.text" /></p>
        </div>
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
        <div class="chart-card">
          <div v-if="b.title" class="chart-title">{{ b.title }}</div>
          <div class="chart-svg-wrap">
            <KLineChart
              v-if="b.kind === 'kline' || b.kind === 'kline-shapes'"
              :candles="b.data.candles"
            />
            <LineChart v-else-if="b.kind === 'line'" :data="b.data" />
          </div>
          <figcaption v-if="b.caption" class="chart-caption"><RichText :text="b.caption" /></figcaption>
        </div>
      </figure>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.lesson-blocks {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ============ 段落 ============ */
.block-p {
  margin: 0;
  font-size: 15px;
  line-height: 1.75;
  color: var(--text-2);
}

/* ============ 二级标题 ============ */
.block-h2 {
  font-size: 22px;
  font-weight: 700;
  margin: 16px 0 0;
  padding-top: 10px;
  line-height: 1.4;
  color: var(--text);
}

/* ============ 列表 ============ */
.block-list {
  display: grid;
  gap: 8px;
}
.list-item {
  display: flex;
  gap: 10px;
  font-size: 15px;
  line-height: 1.7;
  color: var(--text-2);
}
.list-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--primary);
  margin-top: 11px;
  flex-shrink: 0;
}

/* ============ 类比卡片（黄色） ============ */
.block-analogy {
  background: var(--analogy-bg);
  border: 1px solid var(--analogy-border);
  border-radius: var(--radius-lg);
  padding: 16px 20px;
  display: flex;
  gap: 14px;
  align-items: flex-start;
  position: relative;
  overflow: hidden;
}
.block-analogy::before {
  content: '';
  position: absolute;
  left: 0;
  top: 14px;
  bottom: 14px;
  width: 4px;
  border-radius: 0 4px 4px 0;
  background: var(--yellow);
}

/* ============ 提示卡片（黄色） ============ */
.block-tip {
  background: var(--analogy-bg);
  border: 1px solid var(--analogy-border);
  border-radius: var(--radius-lg);
  padding: 16px 20px;
  display: flex;
  gap: 14px;
  align-items: flex-start;
  position: relative;
  overflow: hidden;
}
.block-tip::before {
  content: '';
  position: absolute;
  left: 0;
  top: 14px;
  bottom: 14px;
  width: 4px;
  border-radius: 0 4px 4px 0;
  background: var(--yellow);
}
.block-icon {
  font-size: 18px;
  flex-shrink: 0;
  line-height: 1.4;
}
.block-content {
  flex: 1;
  min-width: 0;
}
.block-title {
  font-weight: 700;
  color: var(--analogy-title);
  font-size: 14px;
  margin-bottom: 4px;
}
.block-analogy p,
.block-tip p {
  margin: 0;
  font-size: 14px;
  color: var(--text-2);
  line-height: 1.7;
}

/* ============ 表格卡片 ============ */
.block-table {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 4px 0;
  overflow-x: auto;
  box-shadow: var(--shadow-card);
}
.block-table table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  background: var(--card);
}
.block-table th {
  background: var(--table-th-bg);
  text-align: left;
  padding: 12px 20px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
}
.block-table td {
  border-bottom: 1px solid var(--border);
  padding: 12px 20px;
  color: var(--text-2);
}
.block-table tr:last-child td { border-bottom: none; }
.block-table tr:hover td { background: var(--table-hover-bg); }

/* ============ 图表卡片 ============ */
.block-chart { margin: 0; }
.chart-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 20px 24px;
  box-shadow: var(--shadow-card);
}
.chart-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
  margin-bottom: 14px;
}
.chart-svg-wrap {
  background: var(--chart-card-bg);
  border-radius: 12px;
  overflow: hidden;
}
.chart-svg-wrap svg {
  width: 100%;
  height: auto;
  display: block;
}
.chart-caption {
  text-align: center;
  font-size: 13px;
  color: var(--text-3);
  margin-top: 12px;
  margin-bottom: 0;
}
</style>
