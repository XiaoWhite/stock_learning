<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: { type: Object, required: true },
  height: { type: Number, default: 240 }
})

const W = 640
const PAD = { top: 24, right: 24, bottom: 36, left: 40 }

// 用 CSS 变量引用调色板，light/dark 主题自动适配
const COLORS = ['var(--red)', 'var(--primary)', 'var(--amber)', 'var(--chart-teal)', 'var(--chart-violet)']

const layout = computed(() => {
  const xLabels = props.data.xLabels || []
  const series = props.data.series || []
  const all = series.flatMap((s) => s.points)
  const min = Math.min(...all)
  const max = Math.max(...all)
  const span = max - min || 1
  const innerW = W - PAD.left - PAD.right
  const innerH = props.height - PAD.top - PAD.bottom

  const x = (i) => (xLabels.length > 1 ? PAD.left + (i / (xLabels.length - 1)) * innerW : PAD.left + innerW / 2)
  const y = (v) => PAD.top + ((max - v) / span) * innerH

  const lines = series.map((s, si) => ({
    name: s.name,
    color: COLORS[si % COLORS.length],
    path: s.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p).toFixed(1)}`).join(' '),
    points: s.points.map((p, i) => ({ cx: x(i), cy: y(p) }))
  }))

  const ticks = []
  for (let i = 0; i <= 4; i++) ticks.push({ y: y(max - (span * i) / 4), v: max - (span * i) / 4 })

  return { lines, ticks, xLabels, x, legendH: 20 + 18 * series.length }
})
</script>

<template>
  <svg :viewBox="`0 0 ${W} ${height}`" class="line-chart" role="img">
    <g v-for="t in layout.ticks" :key="t.v">
      <line :x1="PAD.left" :x2="W - PAD.right" :y1="t.y" :y2="t.y" class="grid-line" />
      <text :x="PAD.left - 8" :y="t.y + 4" class="axis-label" text-anchor="end">{{ t.v.toFixed(1) }}</text>
    </g>
    <g v-for="(line, si) in layout.lines" :key="si">
      <path :d="line.path" :stroke="line.color" stroke-width="2.5" fill="none" stroke-linejoin="round" stroke-linecap="round" />
      <circle v-for="(p, i) in line.points" :key="i" :cx="p.cx" :cy="p.cy" r="3.5" :fill="line.color" />
    </g>
    <g v-for="(lab, i) in layout.xLabels" :key="i">
      <text :x="layout.x(i)" :y="height - 10" class="axis-label" text-anchor="middle">{{ lab }}</text>
    </g>
    <g v-if="layout.lines.length > 1">
      <rect :x="W - PAD.right - 150" :y="8" width="146" :height="layout.legendH" fill="var(--card)" opacity="0.85" rx="6" />
      <g v-for="(line, si) in layout.lines" :key="'lg' + si">
        <circle :cx="W - PAD.right - 138" :cy="20 + 18 * si" r="4" :fill="line.color" />
        <text :x="W - PAD.right - 126" :y="24 + 18 * si" class="legend-text">{{ line.name }}</text>
      </g>
    </g>
  </svg>
</template>

<style lang="scss" scoped>
.line-chart { display: block; }
</style>
